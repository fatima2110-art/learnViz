// Academy owner queries
// ─────────────────────
// Multi-tenant queries scoped to one academy_id. RLS handles isolation —
// every policy in 003 filters by `get_my_academy_id()` so passing the wrong
// academy_id returns zero rows instead of leaking another tenant's data.

import { supabase } from '@/lib/supabase';

// ── Dashboard KPIs ──────────────────────────────────────────────────────────

export async function getActiveStudentCount(academyId) {
  // Canonical gate is approval_status (migration 008). Academy-enrolled students
  // default to status='active', so only approval_status reflects real activation.
  const { count, error } = await supabase
    .from('users')
    .select('id', { count: 'exact', head: true })
    .eq('academy_id', academyId)
    .eq('role', 'student')
    .eq('approval_status', 'active');
  return { count: count ?? 0, error };
}

export async function getPendingStudentCount(academyId) {
  const { count, error } = await supabase
    .from('users')
    .select('id', { count: 'exact', head: true })
    .eq('academy_id', academyId)
    .eq('role', 'student')
    .eq('approval_status', 'pending_payment');
  return { count: count ?? 0, error };
}

export async function getClassCount(academyId) {
  const { count, error } = await supabase
    .from('academy_classes')
    .select('id', { count: 'exact', head: true })
    .eq('academy_id', academyId);
  return { count: count ?? 0, error };
}

// Activity-this-week placeholder: students whose row was touched in the last
// 7 days. updated_at fires on any profile mutation, which is a defensible
// proxy until we wire a real activity feed (analytics_events join).
export async function getActiveThisWeekCount(academyId) {
  const since = new Date();
  since.setDate(since.getDate() - 7);
  const { count, error } = await supabase
    .from('users')
    .select('id', { count: 'exact', head: true })
    .eq('academy_id', academyId)
    .eq('role', 'student')
    .gte('updated_at', since.toISOString());
  return { count: count ?? 0, error };
}

// ── Classes CRUD ────────────────────────────────────────────────────────────

// Embeds a count of users that reference each class via the named FK so we
// can render "N students enrolled" without an N+1 fan-out.
export async function listClasses(academyId) {
  const { data, error } = await supabase
    .from('academy_classes')
    .select(`
      id, grade, name, created_at,
      students:users!users_academy_class_id_fkey(count)
    `)
    .eq('academy_id', academyId)
    .order('grade', { ascending: true })
    .order('created_at', { ascending: true });

  // Flatten the count: [{ count: N }] → N
  const flat = (data ?? []).map((c) => ({
    ...c,
    student_count: c.students?.[0]?.count ?? 0,
  }));

  return { data: flat, error };
}

export async function createClass(academyId, { grade, name }) {
  const { data, error } = await supabase
    .from('academy_classes')
    .insert({ academy_id: academyId, grade, name })
    .select('id, grade, name, created_at')
    .single();
  return { data, error };
}

export async function renameClass(classId, name) {
  const { error } = await supabase
    .from('academy_classes')
    .update({ name })
    .eq('id', classId);
  return { error };
}

// Hard-block deletion when students reference the class. We surface the count
// to the caller so the UI can show "Can't delete — 3 students enrolled".
export async function deleteClass(classId) {
  const { count, error: countErr } = await supabase
    .from('users')
    .select('id', { count: 'exact', head: true })
    .eq('academy_class_id', classId);

  if (countErr) return { error: countErr };
  if ((count ?? 0) > 0) {
    return {
      error: {
        message: `Cannot delete — ${count} student${count === 1 ? '' : 's'} still enrolled in this class.`,
        code: 'has_students',
        studentCount: count,
      },
    };
  }

  const { error } = await supabase
    .from('academy_classes')
    .delete()
    .eq('id', classId);
  return { error };
}
