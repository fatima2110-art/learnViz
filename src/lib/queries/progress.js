import { supabase } from '@/lib/supabase';

/**
 * Mark a topic as read for a user (idempotent upsert).
 */
export async function markTopicRead(userId, topicId) {
  const { data, error } = await supabase
    .from('user_progress')
    .upsert(
      { user_id: userId, topic_id: topicId, read: true },
      { onConflict: 'user_id,topic_id' },
    )
    .select()
    .single();

  if (error) {
    console.error(
      `[queries.progress] markTopicRead(user=${userId}, topic=${topicId}) failed:`,
      error.message,
    );
    return { data: null, error };
  }
  return { data, error: null };
}

/**
 * Fetch topic ids (and their chapter_id) for a list of chapter UUIDs.
 * Used to compute subject/chapter-level progress percentages client-side.
 */
export async function getTopicIdsByChapters(chapterIds) {
  if (!chapterIds?.length) return { data: [], error: null };
  const { data, error } = await supabase
    .from('topics')
    .select('id, chapter_id')
    .in('chapter_id', chapterIds);

  if (error) {
    console.error('[queries.progress] getTopicIdsByChapters failed:', error.message);
    return { data: null, error };
  }
  return { data, error: null };
}

/**
 * Fetch all progress rows for a given user.
 * @param {string} userId UUID of the user
 * @returns {Promise<{ data: Array<object> | null, error: Error | null }>}
 */
export async function getProgressByUser(userId) {
  const { data, error } = await supabase
    .from('user_progress')
    .select('id, user_id, topic_id, watched, read, watch_count, completed_at, created_at')
    .eq('user_id', userId);

  if (error) {
    console.error(
      `[queries.progress] getProgressByUser(${userId}) failed:`,
      error.message,
    );
    return { data: null, error };
  }
  return { data, error: null };
}

/**
 * Mark a topic as watched for a user. Idempotent: re-watching increments
 * watch_count rather than creating duplicate rows. Relies on the
 * UNIQUE(user_id, topic_id) constraint and an upsert with onConflict.
 *
 * @param {string} userId  UUID of the user
 * @param {string} topicId UUID of the topic
 * @returns {Promise<{ data: object | null, error: Error | null }>}
 */
export async function markTopicWatched(userId, topicId) {
  // First read existing row (if any) so we can carry forward watch_count.
  const { data: existing, error: readError } = await supabase
    .from('user_progress')
    .select('id, watch_count')
    .eq('user_id', userId)
    .eq('topic_id', topicId)
    .maybeSingle();

  if (readError) {
    console.error(
      `[queries.progress] markTopicWatched read failed (user=${userId}, topic=${topicId}):`,
      readError.message,
    );
    return { data: null, error: readError };
  }

  const now = new Date().toISOString();
  const nextCount = (existing?.watch_count ?? 0) + 1;

  const { data, error } = await supabase
    .from('user_progress')
    .upsert(
      {
        user_id: userId,
        topic_id: topicId,
        watched: true,
        watch_count: nextCount,
        completed_at: now,
      },
      { onConflict: 'user_id,topic_id' },
    )
    .select()
    .single();

  if (error) {
    console.error(
      `[queries.progress] markTopicWatched(user=${userId}, topic=${topicId}) failed:`,
      error.message,
    );
    return { data: null, error };
  }
  return { data, error: null };
}
