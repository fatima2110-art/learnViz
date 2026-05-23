// Admin approval queries
// ───────────────────────
// All KPI counts + the moderation actions super_admin uses to clear the
// pending-student queue and moderate academies. Service-role bypass is NOT
// needed — super_admin's RLS policies already grant `is_admin()` full access.

import { supabase } from '@/lib/supabase';

// ── KPI counts ───────────────────────────────────────────────────────────────

export async function getPendingStudentCount() {
  const { count, error } = await supabase
    .from('users')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'student')
    .is('academy_id', null)
    .eq('status', 'pending_approval');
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
      owner:users!academies_owner_user_id_fkey ( id, full_name, email )
    `)
    .order('created_at', { ascending: false })
    .limit(limit);
  return { data: data ?? [], error };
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
