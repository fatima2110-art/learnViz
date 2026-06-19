// Admin approval queries
// ───────────────────────
// All KPI counts + the moderation actions super_admin uses to clear the
// pending-student queue and moderate academies. Service-role bypass is NOT
// needed — super_admin's RLS policies already grant `is_admin()` full access.

import { supabase } from '@/lib/supabase';

// ── KPI counts ───────────────────────────────────────────────────────────────

export async function getPendingStudentCount() {
  // Mirrors the dashboard "Pending Students" section (listPendingPaymentStudents):
  // individual students gated on the canonical approval_status='pending_payment'.
  const { count, error } = await supabase
    .from('users')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'student')
    .eq('approval_status', 'pending_payment');
  return { count: count ?? 0, error };
}

export async function getActiveStudentCount() {
  const { count, error } = await supabase
    .from('users')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'student')
    .eq('status', 'active');
  return { count: count ?? 0, error };
}

export async function getTotalAcademyCount() {
  const { count, error } = await supabase
    .from('academies')
    .select('id', { count: 'exact', head: true });
  return { count: count ?? 0, error };
}

export async function getAcademyEnrolledStudentCount() {
  const { count, error } = await supabase
    .from('users')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'student')
    .not('academy_id', 'is', null);
  return { count: count ?? 0, error };
}

// ── Pending students list ────────────────────────────────────────────────────

export async function listPendingStudents({ limit = null } = {}) {
  let q = supabase
    .from('users')
    .select('id, full_name, email, grade, city, phone, created_at')
    .eq('role', 'student')
    .is('academy_id', null)
    .eq('status', 'pending_approval')
    .order('created_at', { ascending: false });

  if (limit != null) q = q.limit(limit);

  const { data, error } = await q;
  return { data: data ?? [], error };
}

// ── Recent academies list ────────────────────────────────────────────────────

export async function listRecentAcademies({ limit = 10 } = {}) {
  const { data, error } = await supabase
    .from('academies')
    .select(`
      id, name, city, status, suspension_reason, suspended_at, created_at,
      owner:users!academies_owner_user_id_fkey ( id, full_name, email, approval_status, rejection_reason )
    `)
    .order('created_at', { ascending: false })
    .limit(limit);
  return { data: data ?? [], error };
}

// ── Unified payment-approval queue (migration 008) ───────────────────────────
// These read the `approval_status='pending_payment'` gate — distinct from the
// legacy `status='pending_approval'` individual-student flow above. super_admin
// RLS (is_admin()) grants full read access to both tables.

export async function listPendingPaymentAcademies() {
  const { data, error } = await supabase
    .from('academies')
    .select(`
      id, name, city, contact_email, contact_phone, created_at,
      payment_screenshot_path,
      owner:users!academies_owner_user_id_fkey!inner ( id, full_name, email )
    `)
    .eq('owner.approval_status', 'pending_payment')
    .order('created_at', { ascending: false });
  return { data: data ?? [], error };
}

export async function listPendingPaymentStudents() {
  // Individual learners only. Academy-enrolled students carry a batch_id and are
  // approved as a unit via the "Academy Enrollment Batches" queue, so we exclude
  // them here to avoid showing (and approving) them twice.
  const { data, error } = await supabase
    .from('users')
    .select('id, full_name, email, grade, city, phone, created_at, payment_screenshot_path')
    .eq('role', 'student')
    .eq('approval_status', 'pending_payment')
    .is('batch_id', null)
    .order('created_at', { ascending: false });
  return { data: data ?? [], error };
}

// Short-lived SIGNED URL for a private payment-proofs object. Never returns a
// public URL — the bucket is private and admins read via signed URLs only.
export async function getPaymentProofSignedUrl(path, expiresIn = 300) {
  if (!path) return { url: null, error: null };
  const { data, error } = await supabase.storage
    .from('payment-proofs')
    .createSignedUrl(path, expiresIn);
  return { url: data?.signedUrl ?? null, error };
}

// ── Payment-approval actions (RPC, super_admin-gated in the DB) ──────────────
// These call the SECURITY DEFINER functions from migration 010. Authorization
// is enforced inside the function (public.is_admin()); a non-admin caller gets
// a privilege error rather than a silent no-op. target_user_id is the OWNER's
// user id for institutes (not the academy id) — the RPC propagates to the
// academy row internally.

export async function approveAccount(targetUserId) {
  const { error } = await supabase.rpc('approve_account', {
    target_user_id: targetUserId,
  });
  return { error };
}

export async function rejectAccount(targetUserId, reason) {
  const { error } = await supabase.rpc('reject_account', {
    target_user_id: targetUserId,
    reason,
  });
  return { error };
}

// ── Academy enrollment batches (migrations 015 / 016) ────────────────────────
// A batch = one academy submission (one payment screenshot, one approval
// decision) grouping N students. super_admin RLS (is_admin()) grants full read.

export async function listPendingBatches() {
  const { data, error } = await supabase
    .from('enrollment_batches')
    .select(`
      id, academy_id, student_count, payment_proof_path, created_at,
      academy:academies ( id, name )
    `)
    .eq('approval_status', 'pending_payment')
    .order('created_at', { ascending: false });
  return { data: data ?? [], error };
}

// The students belonging to one batch — shown in the expandable batch row.
export async function listBatchStudentsForAdmin(batchId) {
  const { data, error } = await supabase
    .from('users')
    .select(`
      id, full_name, email, grade, city,
      academy_class:academy_classes ( id, name, grade )
    `)
    .eq('batch_id', batchId)
    .eq('role', 'student')
    .order('full_name', { ascending: true });
  return { data: data ?? [], error };
}

// approve_batch returns the roster [{ student_id, full_name, secret_key }].
export async function approveBatch(batchId) {
  const { data, error } = await supabase.rpc('approve_batch', { p_batch_id: batchId });
  return { data: data ?? [], error };
}

export async function rejectBatch(batchId, reason) {
  const { error } = await supabase.rpc('reject_batch', {
    p_batch_id: batchId,
    p_reason: reason,
  });
  return { error };
}

// ── Moderation actions ───────────────────────────────────────────────────────

export async function approveStudent(studentId, adminId) {
  const { error } = await supabase
    .from('users')
    .update({
      status: 'active',
      approved_at: new Date().toISOString(),
      approved_by: adminId,
      rejection_reason: null,
    })
    .eq('id', studentId);
  return { error };
}

export async function approveStudentsBulk(studentIds, adminId) {
  if (!studentIds?.length) return { error: null, count: 0 };
  const { error, count } = await supabase
    .from('users')
    .update({
      status: 'active',
      approved_at: new Date().toISOString(),
      approved_by: adminId,
      rejection_reason: null,
    }, { count: 'exact' })
    .in('id', studentIds);
  return { error, count: count ?? 0 };
}

export async function rejectStudent(studentId, reason) {
  const { error } = await supabase
    .from('users')
    .update({
      status: 'suspended',
      rejection_reason: reason,
    })
    .eq('id', studentId);
  return { error };
}

export async function suspendAcademy(academyId, reason) {
  const { error } = await supabase
    .from('academies')
    .update({
      status: 'suspended',
      suspended_at: new Date().toISOString(),
      suspension_reason: reason,
    })
    .eq('id', academyId);
  return { error };
}

export async function reactivateAcademy(academyId) {
  const { error } = await supabase
    .from('academies')
    .update({
      status: 'active',
      suspended_at: null,
      suspension_reason: null,
    })
    .eq('id', academyId);
  return { error };
}
