// Academy batch-enrollment queries
// ─────────────────────────────────
// Owner-side reads + the enroll-students-batch edge-function call. Enrollment
// needs the service-role admin API (create N auth users) so it goes through the
// edge function; listing is served by RLS (academy_owner_select_students +
// academy_owner_manage_secret_keys, migrations 003 / 015).
//
// Login is secret-key only; academy students use their REAL email under the
// hood — same machinery as individual students. Keys are minted by the
// super_admin at batch approval (approve_batch), not here.

import { supabase } from '@/lib/supabase';

// ── Payment proof upload ──────────────────────────────────────────────────────
// ONE screenshot per batch. Uploaded under the OWNER's {uid}/ prefix so it
// satisfies the payment-proofs INSERT policy (foldername[1] = auth.uid()) and is
// readable by super_admin via signed URL (migration 009).
export async function uploadBatchPaymentProof(file, ownerId) {
  if (!file || !ownerId) return { path: null, error: new Error('Missing file or owner id') };
  const ext = (file.name?.split('.').pop() || 'png').toLowerCase();
  const path = `${ownerId}/batch-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from('payment-proofs')
    .upload(path, file, { upsert: false, contentType: file.type || undefined });
  if (error) return { path: null, error };
  return { path, error: null };
}

// ── Enroll a batch (single or many) ──────────────────────────────────────────
// `students`: [{ full_name, email, class_id, age?, city? }]
// Returns the edge function's JSON: { batch_id, student_count, students:[...] }.
export async function enrollStudentsBatch(students, paymentProofPath) {
  const { data, error } = await supabase.functions.invoke('enroll-students-batch', {
    body: { students, payment_proof_path: paymentProofPath },
  });
  return { data, error };
}

// ── Classes for the form dropdown ─────────────────────────────────────────────
export async function listClassesForBatch(academyId) {
  const { data, error } = await supabase
    .from('academy_classes')
    .select('id, grade, name')
    .eq('academy_id', academyId)
    .order('grade', { ascending: true })
    .order('created_at', { ascending: true });
  return { data: data ?? [], error };
}

// ── Pending students (submitted, awaiting super_admin approval) ───────────────
// Read-only for the academy owner — super_admin is the approval gate. RLS
// (academy_owner_select_students, migration 015) scopes this to the owner's
// academy automatically.
export async function listPendingBatchStudents(academyId) {
  const { data, error } = await supabase
    .from('users')
    .select(`
      id, full_name, email, city, grade, created_at,
      academy_class:academy_classes ( id, name, grade )
    `)
    .eq('academy_id', academyId)
    .eq('role', 'student')
    .eq('approval_status', 'pending_payment')
    .not('batch_id', 'is', null)
    .order('created_at', { ascending: false });
  return { data: data ?? [], error };
}

// ── My Students (batch-enrolled) ──────────────────────────────────────────────
// One row per academy-enrolled student with their class, batch approval status,
// and secret key (visible only once active — generate_student_secret_key links
// the key back to the academy so academy_owner RLS can read it).
export async function listBatchStudents(academyId) {
  const { data, error } = await supabase
    .from('users')
    .select(`
      id, full_name, email, age, city, grade, approval_status, batch_id, created_at,
      academy_class:academy_classes ( id, name, grade ),
      secret_keys ( key, status )
    `)
    .eq('academy_id', academyId)
    .eq('role', 'student')
    .not('batch_id', 'is', null)
    .order('created_at', { ascending: false });

  const rows = (data ?? []).map((s) => {
    const activeKey = (s.secret_keys ?? []).find((k) => k.status === 'active') ?? s.secret_keys?.[0] ?? null;
    return {
      id: s.id,
      full_name: s.full_name,
      email: s.email,
      age: s.age,
      city: s.city,
      grade: s.grade,
      approval_status: s.approval_status,
      class: s.academy_class ?? null,
      created_at: s.created_at,
      secret_key: activeKey?.key ?? null,
    };
  });
  return { data: rows, error };
}
