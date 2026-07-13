// ============================================================================
// lib/simulations/simulationsApi.js
// ----------------------------------------------------------------------------
// Supabase data access for the NEW code_payload simulations engine. Additive —
// uses the existing shared `supabase` client and the new `simulations` table /
// `all_simulations` view only (db/35_simulations.sql).
//
// RLS recap:
//   • anyone may SELECT rows where is_published = true (student read path)
//   • super_admin may do anything (insert/update/publish/delete)
// ============================================================================

import { supabase } from '@/lib/supabase';

/**
 * Fetch the most recent PUBLISHED simulation for a topic (student read path).
 * Returns { data: null } when no published simulation exists yet.
 * @param {string} topicId UUID of the topic
 * @returns {Promise<{ data: object | null, error: Error | null }>}
 */
export async function getPublishedSimulation(topicId) {
  const { data, error } = await supabase
    .from('all_simulations')
    .select('sim_id, topic_id, subject_id, class_level, code_payload, description, is_published, created_at')
    .eq('topic_id', topicId)
    .eq('is_published', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error(`[simulationsApi] getPublishedSimulation(${topicId}) failed:`, error.message);
    return { data: null, error };
  }
  return { data, error: null };
}
