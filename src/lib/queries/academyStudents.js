// Academy student queries
// ───────────────────────
// Reads + non-edge-function mutations the academy_owner uses from the
// Students / Pending Students pages. Enrollment and approval go through edge
// functions (atomicity + service-role needed to create auth.users), but
// listing, revocation, and credential fetches are well-served by RLS.

import { supabase } from '@/lib/supabase';

// ── Lists ────────────────────────────────────────────────────────────────────

// List active / suspended students with their class info.
// `classId` is optional — pass null to skip the class filter.
export async function listStudents({ academyId, status, classId = null }) {
  let q = supabase
    .from('users')
    .select(`
      id, full_name, phone, status, created_at, approved_at, rejection_reason,
      academy_class_id,
      academy_class:academy_classes (id, name, grade)
    `)
    .eq('academy_id', academyId)
    .eq('role', 'student')
    .eq('status', status)
    .order('created_at', { ascending: false });

  if (classId) q = q.eq('academy_class_id', classId);

  const { data, error } = await q;
  return { data: data ?? [], error };
}

export async function listPendingStudents(academyId) {
  const { data, error } = await supabase
    .from('users')
    .select(`
      id, full_name, phone, created_at, academy_class_id,
      academy_class:academy_classes (id, name, grade)
    `)
    .eq('academy_id', academyId)
    .eq('role', 'student')
    .eq('status', 'pending_approval')
    .order('created_at', { ascending: false });
  return { data: data ?? [], error };
}

// ── Credential fetch (for the "View Credentials" affordance) ────────────────

// Returns the active secret key for an already-active student. Used to
// re-open the credentials modal after the initial approval.
export async function getStudentCredential(studentId) {
  const { data, error } = await supabase
    .from('secret_keys')
    .select(`
      key,
      academy_class:academy_classes (id, name, grade)
    `)
    .eq('student_user_id', studentId)
    .eq('status', 'active')
    .maybeSingle();
  return { data, error };
}

// Fire-and-forget audit row. RLS WITH CHECK enforces viewer = self AND
// student belongs to the same academy.
export async function logCredentialView(studentId, viewerId) {
  return supabase.from('credential_view_logs').insert({
    student_id: studentId,
    viewed_by:  viewerId,
  });
}

// ── Revoke access ───────────────────────────────────────────────────────────

// Two coupled writes: flip the user to suspended AND flip the key to revoked.
// We do them sequentially and surface the first failure; the academy_owner
// can re-run the operation if the second write fails — the student is already
// blocked from login at that point (suspended status overrides everything in
// the login edge function).
export async function revokeStudentAccess({ studentId, reason }) {
  const message = `Access revoked: ${reason}`.slice(0, 500);

  const { error: userErr } = await supabase
    .from('users')
    .update({
      status: 'suspended',
      rejection_reason: message,
    })
    .eq('id', studentId);
  if (userErr) return { error: userErr };

  const { error: keyErr } = await supabase
    .from('secret_keys')
    .update({
      status: 'revoked',
      revoked_at: new Date().toISOString(),
    })
    .eq('student_user_id', studentId);
  if (keyErr) return { error: keyErr };

  return { error: null };
}

// ── Reject pending student (within an academy) ──────────────────────────────

// Used by the academy owner's pending-students page. Mirrors the super_admin
// reject action but constrained to one tenant via RLS.
export async function rejectPendingStudent({ studentId, reason }) {
  const { error } = await supabase
    .from('users')
    .update({
      status: 'suspended',
      rejection_reason: reason,
    })
    .eq('id', studentId);
  return { error };
}

// ── Classes for the dropdown ────────────────────────────────────────────────

export async function listClassesForDropdown(academyId) {
  const { data, error } = await supabase
    .from('academy_classes')
    .select('id, grade, name')
    .eq('academy_id', academyId)
    .order('grade', { ascending: true })
    .order('created_at', { ascending: true });
  return { data: data ?? [], error };
}
