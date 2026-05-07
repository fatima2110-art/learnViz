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
 * Fetch a single topic by id, including its animation_json payload.
 * @param {string} id UUID of the topic
 * @returns {Promise<{ data: object | null, error: Error | null }>}
 */
export async function getTopicById(id) {
  const { data, error } = await supabase
    .from('topics')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error(`[queries.topics] getTopicById(${id}) failed:`, error.message);
    return { data: null, error };
  }
  return { data, error: null };
}
