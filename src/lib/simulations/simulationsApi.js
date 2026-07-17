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

/**
 * List saved simulations (admin) from the all_simulations view, newest-edited
 * first. Light fields only (no code_payload). super_admin sees all rows via RLS.
 * @returns {Promise<{ data: Array<object>, error: Error | null }>}
 */
export async function listSimulations() {
  const { data, error } = await supabase
    .from('all_simulations')
    .select('sim_id, topic, topic_id, subject, subject_id, class_level, is_published, created_at, updated_at')
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('[simulationsApi] listSimulations failed:', error.message);
    return { data: [], error };
  }
  return { data: data ?? [], error: null };
}

/**
 * Fetch ONE simulation's full row (including code_payload) plus the topic's
 * chapter_id, so the generator can restore the full Class→Subject→Chapter→Topic
 * selection when opening a saved simulation. No LLM call.
 * @param {string} id simulations.id
 * @returns {Promise<{ data: object | null, error: Error | null }>}
 */
export async function getSimulationById(id) {
  const { data, error } = await supabase
    .from('simulations')
    .select('id, topic_id, subject_id, class_level, code_payload, description, topics(chapter_id, title)')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error(`[simulationsApi] getSimulationById(${id}) failed:`, error.message);
    return { data: null, error };
  }
  return { data, error: null };
}

/**
 * Delete a saved simulation row. Requires super_admin (RLS).
 * @param {string} id simulations.id
 * @returns {Promise<{ error: Error | null }>}
 */
export async function deleteSimulation(id) {
  const { error } = await supabase.from('simulations').delete().eq('id', id);
  if (error) {
    console.error(`[simulationsApi] deleteSimulation(${id}) failed:`, error.message);
    return { error };
  }
  return { error: null };
}

// ── Edge-function helpers (super_admin authoring) ───────────────────────────
// Both functions require a super_admin bearer token (enforced by the Edge
// Function auth gate). We attach the current session's access token.

async function invokeEdge(name, body) {
  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData?.session?.access_token;
  if (!accessToken) return { error: 'not_signed_in', detail: 'Sign in as super_admin first.' };

  const { data, error } = await supabase.functions.invoke(name, {
    body,
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (error) {
    // Unwrap the JSON error body the function returned, if any.
    let detail = error.message;
    const ctx = error.context;
    if (ctx) {
      try {
        const text = await (typeof ctx.clone === 'function' ? ctx.clone() : ctx).text();
        try {
          const b = JSON.parse(text);
          detail = b?.error || b?.detail || text || detail;
        } catch {
          if (text) detail = text;
        }
      } catch {
        /* keep generic */
      }
    }
    return { error: 'invoke_failed', detail };
  }
  if (data?.error) return { error: data.error, detail: data.detail };
  return { data };
}

/**
 * Generate (or update) a simulation via the generate-simulation Edge Function.
 * @param {object} payload { subject, className, topic, details, customPrompt,
 *   imageBase64, existingCode, updateTarget, llmModel }
 *   llmModel: optional Fireworks model path override (e.g. GLM-5.2). Empty/omitted
 *   falls back to the FIREWORKS_MODEL secret (Qwen 3.7 Plus). Only takes effect
 *   while LLM_PROVIDER=fireworks — ignored when the Gemini path is active.
 * @returns {Promise<{ code_payload?: string, error?: string, detail?: string }>}
 */
export async function generateSimulationPayload(payload) {
  const { data, error, detail } = await invokeEdge('generate-simulation', payload);
  if (error) return { error, detail };
  if (!data?.code_payload) return { error: 'no_code_returned' };
  return { code_payload: data.code_payload };
}

/**
 * Ask the suggest-requirements Edge Function for an AI-generated list of
 * interactive elements / variables / controls for a topic, given its title
 * (and optionally a reference image + whatever the admin already typed).
 *
 * IMPORTANT: the returned text is used ONLY as generation input — it is
 * assigned to the in-memory `details` field, which `saveSimulation()` never
 * writes to the database (only `code_payload` is persisted). So this text is
 * never stored and never reaches the student-facing topic page.
 *
 * @param {object} payload { subject, className, topic, existingDetails, imageBase64 }
 * @returns {Promise<{ suggestions?: string, error?: string, detail?: string }>}
 */
export async function suggestRequirements(payload) {
  const { data, error, detail } = await invokeEdge('suggest-requirements', payload);
  if (error) return { error, detail };
  if (!data?.suggestions) return { error: 'no_suggestions_returned' };
  return { suggestions: data.suggestions };
}

/**
 * Save a generated simulation into the existing `simulations` table. Writes
 * `code_payload` and, now, `description` (extracted from the model's
 * <div id="visiolab-description"> — see GenerateSimulation.jsx).
 *   • new (no id): demote any currently-published sim for the topic, then insert
 *     the new one as published.
 *   • existing (id): update that row's code_payload + description in place.
 * Requires super_admin (RLS).
 * @param {object} args { id?, topicId, subjectId, classLevel, codePayload, description? }
 * @returns {Promise<{ data?: object, error?: Error }>}
 */
export async function saveSimulation({ id, topicId, subjectId, classLevel, codePayload, description }) {
  if (id) {
    const { data, error } = await supabase
      .from('simulations')
      .update({ code_payload: codePayload, description: description ?? null })
      .eq('id', id)
      .select()
      .single();
    if (error) {
      console.error('[simulationsApi] saveSimulation update failed:', error.message);
      return { error };
    }
    return { data };
  }

  const { data: userData } = await supabase.auth.getUser();
  const createdBy = userData?.user?.id ?? null;

  // At most one published simulation per topic.
  const { error: demoteError } = await supabase
    .from('simulations')
    .update({ is_published: false })
    .eq('topic_id', topicId)
    .eq('is_published', true);
  if (demoteError) {
    console.error('[simulationsApi] saveSimulation demote failed:', demoteError.message);
    return { error: demoteError };
  }

  const { data, error } = await supabase
    .from('simulations')
    .insert({
      topic_id: topicId,
      subject_id: subjectId || null,
      class_level: classLevel ? Number(classLevel) : null,
      code_payload: codePayload,
      description: description ?? null,
      created_by: createdBy,
      is_published: true,
    })
    .select()
    .single();

  if (error) {
    console.error('[simulationsApi] saveSimulation insert failed:', error.message);
    return { error };
  }
  return { data };
}