import { supabase } from '@/lib/supabase';

/**
 * Fetch all active subjects for a given class level (9–12), ordered by order_index.
 * @param {number} classLevel
 * @returns {Promise<{ data: Array<object> | null, error: Error | null }>}
 */
export async function getSubjectsByClass(classLevel) {
  const { data, error } = await supabase
    .from('subjects')
    .select('id, name, name_ur, class_level, color_hex, icon_url, description, order_index')
    .eq('class_level', classLevel)
    .eq('is_active', true)
    .order('order_index', { ascending: true });

  if (error) {
    console.error(`[queries.subjects] getSubjectsByClass(${classLevel}) failed:`, error.message);
    return { data: null, error };
  }
  return { data, error: null };
}

/**
 * Fetch a single subject by id with its full descriptive payload.
 * @param {string} id UUID of the subject
 * @returns {Promise<{ data: object | null, error: Error | null }>}
 */
export async function getSubjectById(id) {
  const { data, error } = await supabase
    .from('subjects')
    .select('id, name, name_ur, class_level, color_hex, icon_url, description, order_index, is_active')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error(`[queries.subjects] getSubjectById(${id}) failed:`, error.message);
    return { data: null, error };
  }
  return { data, error: null };
}
