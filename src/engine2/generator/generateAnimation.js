// ============================================================================
// engine2 / generator / generateAnimation.js
// ----------------------------------------------------------------------------
// Thin client for the "generate-animation" Supabase Edge Function. The Gemini
// API key lives ONLY in the edge function's secrets — it never appears here or
// anywhere on the frontend. We just pass a topic_id (and, on a retry, the prior
// validation error) and get back the raw spec for the caller to validate.
// ============================================================================

import { supabase } from '@/lib/supabase';

/**
 * Ask the edge function to generate an animation spec for a topic.
 * `supabase.functions.invoke` automatically attaches the signed-in user's JWT,
 * which the edge function uses to enforce super_admin access.
 *
 * @param {string} topicId UUID of the topic
 * @param {object} [opts]
 * @param {object} [opts.previousError] Zod validation error from a failed attempt
 * @param {object} [opts.previousSpec]  the invalid spec from a failed attempt
 * @returns {Promise<{ spec: object, model: string } | { error: string, detail?: string }>}
 */
export async function generateAnimation(topicId, opts = {}) {
  const body = { topic_id: topicId };
  if (opts.previousError) body.previous_error = opts.previousError;
  if (opts.previousSpec) body.previous_spec = opts.previousSpec;

  // Explicitly attach the signed-in user's access token. `functions.invoke`
  // normally does this automatically, but attaching it here guarantees the edge
  // function sees a valid user JWT (it requires super_admin) even if the
  // auto-set header is stale. If there's no session at all, fail clearly.
  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData?.session?.access_token;
  if (!accessToken) {
    return { error: 'not_signed_in', detail: 'No active Supabase session — sign in as super_admin first.' };
  }

  const { data, error } = await supabase.functions.invoke('generate-animation', {
    body,
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  // Transport / non-2xx errors come back on `error`. supabase-js wraps the
  // original Response on `error.context` — read it so the function's actual
  // error body (e.g. { error: 'missing_gemini_key' }) surfaces instead of the
  // generic "non-2xx status code" message.
  if (error) {
    let code = 'invoke_failed';
    let detail = error.message;
    let status;
    const ctx = error.context;
    if (ctx) {
      status = ctx.status;
      try {
        const cloned = typeof ctx.clone === 'function' ? ctx.clone() : ctx;
        const bodyText = await cloned.text();
        try {
          const body = JSON.parse(bodyText);
          if (body?.error) code = body.error;
          detail = body?.detail ?? body?.error ?? bodyText ?? detail;
        } catch {
          if (bodyText) detail = bodyText;
        }
      } catch {
        /* body not readable — keep the generic message */
      }
    }
    console.error(
      `[engine2.generateAnimation] invoke failed (status=${status ?? '?'}):`,
      code,
      detail,
    );
    return { error: code, detail, status };
  }

  // The function itself may return a structured error body with a 2xx-less code
  // that the client surfaces as data in some setups — handle both shapes.
  if (data?.error) {
    return { error: data.error, detail: data.detail };
  }

  if (!data?.spec) {
    return { error: 'no_spec_returned' };
  }

  return { spec: data.spec, model: data.model ?? 'unknown' };
}

export default generateAnimation;
