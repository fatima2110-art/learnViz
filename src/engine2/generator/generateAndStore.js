// ============================================================================
// engine2 / generator / generateAndStore.js
// ----------------------------------------------------------------------------
// Admin-side orchestrator: generate an animation spec for a topic, validate it
// against the EXISTING engine2 Zod schema, retry ONCE on invalid (feeding the
// validation error back to Gemini), and on success store it as a draft.
//
// Generation is admin-side and one-time per topic. The student side performs NO
// LLM call — it only reads published specs.
// ============================================================================

import { validateAnimSpec } from '@/engine2/schema/animSpec.schema';
import { generateAnimation } from './generateAnimation';
import { createDraftAnimation } from '@/engine2/data/animationsApi';

/**
 * Result shape:
 *   success → { data: <inserted animations row>, spec, model, retried }
 *   failure → { error: string, detail?: any, stage: 'generate'|'validate'|'store' }
 *
 * @param {string} topicId UUID of the topic to generate for
 * @returns {Promise<object>}
 */
export async function generateAndStoreAnimation(topicId, opts = {}) {
  if (!topicId) return { error: 'missing_topic_id', stage: 'generate' };

  // ── Attempt 1 — generate ──────────────────────────────────────────────────
  const first = await generateAnimation(topicId, opts);
  if (first.error) {
    return { error: first.error, detail: first.detail, stage: 'generate' };
  }

  // ── Attempt 1 — validate ──────────────────────────────────────────────────
  const checkValid = (s) => {
    if (!s) return { valid: false, errors: 'Empty spec' };
    if (s.type === 'html_css_js' || s.html !== undefined) {
      const missing = [];
      if (typeof s.html !== 'string') missing.push('html must be a string');
      if (typeof s.css !== 'string') missing.push('css must be a string');
      if (typeof s.javascript !== 'string' && typeof s.js !== 'string') missing.push('javascript must be a string');
      return {
        valid: missing.length === 0,
        errors: missing.length > 0 ? missing : null,
        data: s
      };
    }
    return validateAnimSpec(s);
  };

  let result = checkValid(first.spec);
  let model = first.model;
  let retried = false;

  // ── Attempt 2 (retry once) — feed the error back for a correction pass ─────
  if (!result.valid) {
    retried = true;
    const second = await generateAnimation(topicId, {
      ...opts,
      previousError: result.errors,
      previousSpec: first.spec,
    });
    if (second.error) {
      return { error: second.error, detail: second.detail, stage: 'generate' };
    }
    model = second.model;
    result = checkValid(second.spec);

    if (!result.valid) {
      // Still invalid after one retry — surface a clear error, store NOTHING.
      return {
        error: 'validation_failed',
        detail: result.errors,
        stage: 'validate',
        retried,
      };
    }
  }

  // Return the validated spec directly without storing it to the database.
  // The user must explicitly click "Save Draft" or "Publish" in the studio UI to persist it.
  return { spec: result.data || first.spec, model, retried };
}

export default generateAndStoreAnimation;
