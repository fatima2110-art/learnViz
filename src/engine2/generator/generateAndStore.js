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
export async function generateAndStoreAnimation(topicId) {
  if (!topicId) return { error: 'missing_topic_id', stage: 'generate' };

  // ── Attempt 1 — generate ──────────────────────────────────────────────────
  const first = await generateAnimation(topicId);
  if (first.error) {
    return { error: first.error, detail: first.detail, stage: 'generate' };
  }

  // ── Attempt 1 — validate ──────────────────────────────────────────────────
  let result = validateAnimSpec(first.spec);
  let model = first.model;
  let retried = false;

  // ── Attempt 2 (retry once) — feed the error back for a correction pass ─────
  if (!result.valid) {
    retried = true;
    const second = await generateAnimation(topicId, {
      previousError: result.errors,
      previousSpec: first.spec,
    });
    if (second.error) {
      return { error: second.error, detail: second.detail, stage: 'generate' };
    }
    model = second.model;
    result = validateAnimSpec(second.spec);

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

  // ── Store the validated spec as a draft ───────────────────────────────────
  const { data, error } = await createDraftAnimation(topicId, result.data, model);
  if (error) {
    return { error: 'store_failed', detail: error.message, stage: 'store', retried };
  }

  return { data, spec: result.data, model, retried };
}

export default generateAndStoreAnimation;
