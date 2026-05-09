import { supabase } from '@/lib/supabase';

/**
 * Fetch id + subject_id for a list of subject UUIDs (active chapters only).
 * Used for computing subject-level progress percentages in the Dashboard.
 */
export async function getChaptersBySubjects(subjectIds) {
  if (!subjectIds?.length) return { data: [], error: null };
  const { data, error } = await supabase
    .from('chapters')
    .select('id, subject_id')
    .in('subject_id', subjectIds)
    .eq('is_active', true);

  if (error) {
    console.error('[queries.chapters] getChaptersBySubjects failed:', error.message);
    return { data: null, error };
  }
  return { data, error: null };
}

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

/**
 * Fetch a single chapter by id, with its parent subject joined for breadcrumb context.
 * @param {string} id UUID of the chapter
 * @returns {Promise<{ data: object | null, error: Error | null }>}
 */
export async function getChapterById(id) {
  const { data, error } = await supabase
    .from('chapters')
    .select(
      'id, subject_id, title, title_ur, description, order_index, is_active, subject:subjects(id, name, name_ur, color_hex, class_level)',
    )
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error(`[queries.chapters] getChapterById(${id}) failed:`, error.message);
    return { data: null, error };
  }
  return { data, error: null };
}
