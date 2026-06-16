import { supabase } from '@/lib/supabase';

// ── Stats ─────────────────────────────────────────────────────────────────────

export async function getAdminStats() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const [usersRes, premiumRes, watchedTodayRes, revenueRes] = await Promise.all([
    supabase.from('users').select('*', { count: 'exact', head: true }),
    supabase.from('subscriptions')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active')
      .neq('plan_type', 'free'),
    supabase.from('user_progress')
      .select('*', { count: 'exact', head: true })
      .gte('completed_at', today.toISOString()),
    supabase.from('subscriptions')
      .select('amount_pkr')
      .gte('created_at', monthStart.toISOString()),
  ]);

  const revenue = (revenueRes.data ?? []).reduce((s, r) => s + (r.amount_pkr ?? 0), 0);
  return {
    totalUsers: usersRes.count ?? 0,
    premiumUsers: premiumRes.count ?? 0,
    watchedToday: watchedTodayRes.count ?? 0,
    revenueMonth: revenue,
    error: usersRes.error || premiumRes.error || watchedTodayRes.error || revenueRes.error,
  };
}

export async function getRecentSignups(limit = 10) {
  return supabase
    .from('users')
    .select('id, email, full_name, role, class_level, created_at')
    .order('created_at', { ascending: false })
    .limit(limit);
}

export async function getUsersCreatedSince(date) {
  return supabase
    .from('users')
    .select('id, created_at')
    .gte('created_at', date.toISOString());
}

export async function getProgressSince(date) {
  return supabase
    .from('user_progress')
    .select('id, user_id, topic_id, completed_at, topics(title, animation_type)')
    .gte('completed_at', date.toISOString())
    .not('completed_at', 'is', null);
}

// ── Users ─────────────────────────────────────────────────────────────────────

export async function getAllUsers() {
  return supabase
    .from('users')
    .select('*, subscriptions(plan_type, status, expires_at)')
    .order('created_at', { ascending: false });
}

export async function updateUserRole(userId, role) {
  return supabase
    .from('users')
    .update({ role })
    .eq('id', userId)
    .select()
    .single();
}

export async function searchUsers(query) {
  return supabase
    .from('users')
    .select('id, email, full_name')
    .or(`email.ilike.%${query}%,full_name.ilike.%${query}%`)
    .limit(8);
}

// ── Subjects ──────────────────────────────────────────────────────────────────

export async function getAllSubjects() {
  return supabase
    .from('subjects')
    .select('*')
    .order('class_level')
    .order('order_index');
}

export async function createSubject(values) {
  return supabase.from('subjects').insert(values).select().single();
}

export async function updateSubject(id, values) {
  return supabase.from('subjects').update(values).eq('id', id).select().single();
}

// ── Chapters ──────────────────────────────────────────────────────────────────

export async function getAllChapters(subjectId = null) {
  let q = supabase
    .from('chapters')
    .select('*, subjects(id, name, class_level)')
    .order('order_index');
  if (subjectId) q = q.eq('subject_id', subjectId);
  return q;
}

export async function createChapter(values) {
  return supabase.from('chapters').insert(values).select().single();
}

export async function updateChapter(id, values) {
  return supabase.from('chapters').update(values).eq('id', id).select().single();
}

export async function deleteChapter(id) {
  return supabase.from('chapters').delete().eq('id', id);
}

// ── Topics ────────────────────────────────────────────────────────────────────

export async function getAllTopics(chapterId = null) {
  let q = supabase
    .from('topics')
    .select('id, title, title_ur, animation_type, is_premium, order_index, duration_secs, chapter_id, chapters(title, subjects(name, class_level))')
    .order('order_index');
  if (chapterId) q = q.eq('chapter_id', chapterId);
  return q;
}

export async function getTopicForEdit(id) {
  return supabase.from('topics').select('*').eq('id', id).single();
}

export async function createTopic(values) {
  return supabase.from('topics').insert(values).select().single();
}

export async function updateTopic(id, values) {
  const res = await supabase.from('topics').update(values).eq('id', id).select().single();

  // Verify the write succeeded by checking the returned row
  if (res.data && values.animation_json) {
    const returnedJson = res.data.animation_json;
    const sentJson = values.animation_json;

    // Check if the returned animation_json matches what was sent
    if (JSON.stringify(returnedJson) !== JSON.stringify(sentJson)) {
      console.warn('⚠️ updateTopic: Returned animation_json does not match sent value. Data may not have persisted.', {
        sent: sentJson,
        returned: returnedJson,
      });
    }
  }

  return res;
}

export async function deleteTopic(id) {
  return supabase.from('topics').delete().eq('id', id);
}

// ── Per-student analytics ─────────────────────────────────────────────────────

export async function getStudentsWithProgress() {
  return supabase
    .from('users')
    .select(`
      id, full_name, email, created_at, class_level, role,
      user_progress (
        id, watched, completed_at, created_at,
        topics (
          id, title, animation_type,
          chapters ( title, subjects ( name ) )
        )
      )
    `)
    .eq('role', 'student')
    .order('created_at', { ascending: false });
}

export async function getTotalTopicCount() {
  return supabase.from('topics').select('*', { count: 'exact', head: true });
}

// ── Subscriptions ─────────────────────────────────────────────────────────────

export async function getAllSubscriptions() {
  return supabase
    .from('subscriptions')
    .select('*, users(email, full_name)')
    .order('created_at', { ascending: false });
}

export async function createSubscription(values) {
  return supabase.from('subscriptions').insert(values).select().single();
}

export async function updateSubscription(id, values) {
  return supabase.from('subscriptions').update(values).eq('id', id).select().single();
}
