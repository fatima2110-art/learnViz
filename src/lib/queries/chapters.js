import { supabase } from '@/lib/supabase';

/**
 * Fetch all active chapters belonging to a subject, ordered by order_index.
 * @param {string} subjectId UUID of the subject
 * @returns {Promise<{ data: Array<object> | null, error: Error | null }>}
 */
export async function getChaptersBySubject(subjectId) {
  const { data, error } = await supabase
    .from('chapters')
    .select('id, subject_id, title, title_ur, description, order_index')
    .eq('subject_id', subjectId)
    .eq('is_active', true)
    .order('order_index', { ascending: true });

  if (error) {
    console.error(
      `[queries.chapters] getChaptersBySubject(${subjectId}) failed:`,
      error.message,
    );
    return { data: null, error };
  }
  return { data, error: null };
}
