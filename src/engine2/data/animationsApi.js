// ============================================================================
// engine2 / data / animationsApi.js
// ----------------------------------------------------------------------------
// Supabase data access for the engine2 `animations` table. Additive — uses the
// existing shared `supabase` client and the new `animations` table only.
//
// RLS recap (db/07_animations.sql):
//   • anyone may SELECT rows where status='published'
//   • super_admin may do anything (insert drafts, read drafts, publish, delete)
// ============================================================================

import { supabase } from '@/lib/supabase';

/**
 * Insert a generated spec as a DRAFT animation for a topic.
 * Requires the caller to be signed in as super_admin (enforced by RLS).
 * @param {string} topicId UUID of the topic
 * @param {object} spec    a spec already validated against the engine2 Zod schema
 * @param {string} model   the model name that produced it (e.g. "gemini-2.5-flash")
 * @returns {Promise<{ data: object | null, error: Error | null }>}
 */
export async function createDraftAnimation(topicId, spec, model) {
  const { data, error } = await supabase
    .from('animations')
    .insert({ topic_id: topicId, spec, status: 'draft', model })
    .select()
    .single();

  if (error) {
    console.error(
      `[engine2.animationsApi] createDraftAnimation(topic=${topicId}) failed:`,
      error.message,
    );
    return { data: null, error };
  }
  return { data, error: null };
}

/**
 * List every animation row for a topic (newest first). Drafts are visible only
 * to super_admin (RLS); anonymous/student callers see published rows only.
 * @param {string} topicId UUID of the topic
 * @returns {Promise<{ data: Array<object> | null, error: Error | null }>}
 */
export async function listAnimationsByTopic(topicId) {
  const { data, error } = await supabase
    .from('animations')
    .select('id, topic_id, status, model, created_at, spec')
    .eq('topic_id', topicId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error(
      `[engine2.animationsApi] listAnimationsByTopic(${topicId}) failed:`,
      error.message,
    );
    return { data: null, error };
  }
  return { data, error: null };
}

/**
 * Publish an animation: mark the chosen row 'published' and demote any other
 * published row for the same topic back to 'draft', so a topic has at most ONE
 * published animation. Requires super_admin (RLS).
 * @param {string} animationId UUID of the animation row to publish
 * @param {string} topicId     UUID of its topic (used to demote siblings)
 * @returns {Promise<{ data: object | null, error: Error | null }>}
 */
export async function publishAnimation(animationId, topicId) {
  // Demote any currently-published rows for this topic (excluding the target).
  const { error: demoteError } = await supabase
    .from('animations')
    .update({ status: 'draft' })
    .eq('topic_id', topicId)
    .eq('status', 'published')
    .neq('id', animationId);

  if (demoteError) {
    console.error(
      `[engine2.animationsApi] publishAnimation demote(topic=${topicId}) failed:`,
      demoteError.message,
    );
    return { data: null, error: demoteError };
  }

  // Promote the chosen row.
  const { data, error } = await supabase
    .from('animations')
    .update({ status: 'published' })
    .eq('id', animationId)
    .select()
    .single();

  if (error) {
    console.error(
      `[engine2.animationsApi] publishAnimation(${animationId}) failed:`,
      error.message,
    );
    return { data: null, error };
  }
  return { data, error: null };
}

/**
 * Fetch the most recent PUBLISHED spec for a topic (student read path).
 * Returns { data: null } when no published animation exists yet.
 * @param {string} topicId UUID of the topic
 * @returns {Promise<{ data: object | null, error: Error | null }>}
 */
export async function getPublishedAnimation(topicId) {
  const { data, error } = await supabase
    .from('animations')
    .select('id, topic_id, status, model, created_at, spec')
    .eq('topic_id', topicId)
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error(
      `[engine2.animationsApi] getPublishedAnimation(${topicId}) failed:`,
      error.message,
    );
    return { data: null, error };
  }
  return { data, error: null };
}
