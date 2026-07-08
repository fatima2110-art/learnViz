import { supabase } from '@/lib/supabase';

/**
 * Fetch all topics in a chapter, ordered by order_index.
 * Returns lightweight summary fields — animation_json is excluded for performance.
 * @param {string} chapterId UUID of the chapter
 * @returns {Promise<{ data: Array<object> | null, error: Error | null }>}
 */
export async function getTopicsByChapter(chapterId) {
  const { data, error } = await supabase
    .from('topics')
    .select(
      'id, chapter_id, title, title_ur, is_premium, order_index, thumbnail_url, duration_secs, animation_type',
    )
    .eq('chapter_id', chapterId)
    .order('order_index', { ascending: true });

  if (error) {
    console.error(
      `[queries.topics] getTopicsByChapter(${chapterId}) failed:`,
      error.message,
    );
    return { data: null, error };
  }
  return { data, error: null };
}

/**
 * Fetch every topic with just enough context to populate a picker: title,
 * explanation (used to pre-fill a simulation description), and subject/class
 * grouping. Ordered by subject then chapter then order_index.
 * @returns {Promise<{ data: Array<object> | null, error: Error | null }>}
 */
export async function getAllTopicsBrief() {
  const { data, error } = await supabase
    .from('topics')
    .select(
      'id, title, explanation, animation_type, sim_key, order_index, ' +
        'chapter:chapters(id, title, subject:subjects(id, name, class_level))',
    )
    .order('order_index', { ascending: true });

  if (error) {
    console.error('[queries.topics] getAllTopicsBrief failed:', error.message);
    return { data: null, error };
  }
  return { data, error: null };
}

/**
 * Fetch a single topic by id, including its animation_json payload and chapter+subject context.
 * @param {string} id UUID of the topic
 * @returns {Promise<{ data: object | null, error: Error | null }>}
 */
export async function getTopicById(id) {
  const { data, error } = await supabase
    .from('topics')
    .select(
      '*, chapter:chapters(id, title, title_ur, subject:subjects(id, name, name_ur, color_hex, class_level))',
    )
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error(`[queries.topics] getTopicById(${id}) failed:`, error.message);
    return { data: null, error };
  }
  return { data, error: null };
}

/**
 * Fetch sibling topics from the same chapter, excluding the current topic, capped to `limit`.
 * @param {string} chapterId      UUID of the chapter
 * @param {string} excludeTopicId UUID of the topic to exclude (the one currently open)
 * @param {number} limit          Max rows to return (default 4)
 * @returns {Promise<{ data: Array<object> | null, error: Error | null }>}
 */
export async function getRelatedTopics(chapterId, excludeTopicId, limit = 4) {
  const { data, error } = await supabase
    .from('topics')
    .select(
      'id, chapter_id, title, title_ur, is_premium, order_index, thumbnail_url, duration_secs, animation_type',
    )
    .eq('chapter_id', chapterId)
    .neq('id', excludeTopicId)
    .order('order_index', { ascending: true })
    .limit(limit);

  if (error) {
    console.error(
      `[queries.topics] getRelatedTopics(chapter=${chapterId}) failed:`,
      error.message,
    );
    return { data: null, error };
  }
  return { data, error: null };
}

/**
 * Fetch the user_progress row for a single user/topic pair, if any.
 * @param {string} userId  UUID of the user
 * @param {string} topicId UUID of the topic
 * @returns {Promise<{ data: object | null, error: Error | null }>}
 */
export async function getProgressForTopic(userId, topicId) {
  const { data, error } = await supabase
    .from('user_progress')
    .select('id, watched, watch_count, completed_at')
    .eq('user_id', userId)
    .eq('topic_id', topicId)
    .maybeSingle();

  if (error) {
    console.error(
      `[queries.topics] getProgressForTopic(user=${userId}, topic=${topicId}) failed:`,
      error.message,
    );
    return { data: null, error };
  }
  return { data, error: null };
}
