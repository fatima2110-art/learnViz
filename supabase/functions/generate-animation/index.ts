// ============================================================================
// supabase/functions/generate-animation/index.ts
// PTB Visual Learning Platform — engine2 animation spec generator (Gemini)
// ----------------------------------------------------------------------------
// Flow (called by a super_admin from the engine2 generator):
//   1. Authenticate the caller and verify role='super_admin'.
//   2. Read the target topic's content (title/explanation EN+UR + subject/class).
//   3. Build a prompt = universal animation-spec rules + a short valid example
//      + the topic content (+ optional prior validation error for a retry).
//   4. Call Google Gemini (gemini-2.5-flash, responseMimeType application/json).
//   5. Return { spec, model } to the caller. The caller validates with the Zod
//      schema and stores it — this function does NOT validate or write.
//
// SECRETS (set in Dashboard → Project Settings → Edge Functions → Secrets, or
// `Manage secrets` on this function):
//   GEMINI_API_KEY   — Google AI Studio API key. NEVER shipped to the client.
//   (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / SUPABASE_ANON_KEY are provided
//    automatically by the platform.)
// ============================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

// ── Config ──────────────────────────────────────────────────────────────────

// Fallback chain — tried IN ORDER. If a model is overloaded (503) or rate-limited
// (429), we retry it a couple of times with backoff, then fall through to the
// next model. This is what makes the generator survive Gemini "busy" errors.
const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite'];
const GEMINI_TEMPERATURE = 0.3;
const MAX_ATTEMPTS_PER_MODEL = 2;
const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ── HTTP helpers ────────────────────────────────────────────────────────────

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'content-type': 'application/json' },
  });
}

// ── Prompt building ───────────────────────────────────────────────────────────

// Kept in sync with src/engine2/schema/animSpec.schema.js. The frontend Zod
// schema remains the single source of truth — if the model drifts, validation
// catches it and we retry once with the error.
const SPEC_RULES = `
You generate ONE JSON animation spec for a science/math topic. Output JSON ONLY
(no markdown, no commentary). The spec MUST match this exact shape:

{
  "version": "2.0",
  "meta": { "title": { "en": string, "ur": string } },
  "canvas": { "width": 800, "height": 450, "bg": "#FBFAF7" },
  "elements": [ <element>, ... ],   // 4..18 visual objects
  "steps": [ <step>, ... ]          // 3..10 timeline steps
}

ELEMENTS — PRIMITIVES ONLY (no images, no SVG paths, no asset library). Each has
a unique string "id". Allowed types and their fields:
  - circle:  { id, type:"circle",  cx, cy, r,  fill?, stroke?, strokeWidth?, opacity? }
  - ellipse: { id, type:"ellipse", cx, cy, rx, ry, fill?, stroke?, strokeWidth?, opacity? }
  - rect:    { id, type:"rect",    x, y, width, height, rx?, fill?, stroke?, strokeWidth?, opacity? }
  - line:    { id, type:"line",    x1, y1, x2, y2, stroke?, strokeWidth?, opacity? }
  - arrow:   { id, type:"arrow",   x1, y1, x2, y2, stroke?, strokeWidth?, opacity? }
  - text:    { id, type:"text",    x, y, text:(string OR {en,ur}), fontSize?, fontWeight?, textAnchor?("start"|"middle"|"end"), fill?, opacity? }

COORDINATES: live inside the 800x450 canvas. Keep all shapes well within bounds.
VISIBILITY: an element's "opacity" is its INITIAL opacity and DEFAULTS TO 0
(hidden). Reveal an element with a "fadeIn" op in a step. Set "opacity":1 only
for things that must be on screen from the very first frame.

STEPS — a timeline. Each step:
  { "narration": { "en": string, "ur": string }, "durationMs": 2000..4000, "ops": [ <op> ] }
Every step MUST have bilingual narration (en AND ur). Urdu must be real, correct
Urdu authored for the concept — NEVER transliteration or machine gibberish.

OPS — allowed operations only:
  - { "op":"fadeIn",    "target": <elementId> }
  - { "op":"fadeOut",   "target": <elementId> }
  - { "op":"highlight", "target": <elementId>, "color"?: "#hex" }     // glow
  - { "op":"move",      "target": <elementId>, "dx": number, "dy": number }  // translate offset from declared position
  - { "op":"scale",     "target": <elementId>, "to": number }          // scale about own center
  - { "op":"zoom",      "cx": number, "cy": number, "scale": number }   // camera: re-frame around (cx,cy)

RULES:
  - Use ONLY the element types and ops above. No other fields, no other ops.
  - Build the scene progressively: fade elements in across steps; move/scale to
    show change; use a camera "zoom" to focus on the key detail near the end.
  - Colors are CSS hex strings. Prefer a clean palette (e.g. accent #3B5BDB,
    teal #0F766E, warm #E8956E, ink #1A1A1F on the #FBFAF7 canvas).

COVALENT BONDING: if the topic involves covalent bonds, depict SHARED ELECTRONS
as small circle dots (r ~7, clearly smaller than the atoms). For each bond,
create a shared PAIR of 2 dots (one originating near each atom), fadeIn them near
their parent atoms, then "move" both into the bond region between the two atoms,
and "highlight" the pair to emphasise the electrons are shared.
`.trim();

const EXAMPLE_SPEC = JSON.stringify({
  version: '2.0',
  meta: { title: { en: 'Simple Circuit', ur: 'سادہ برقی دائرہ' } },
  canvas: { width: 800, height: 450, bg: '#FBFAF7' },
  elements: [
    { id: 'battery', type: 'rect', x: 360, y: 330, width: 80, height: 40, rx: 6, fill: '#0F766E' },
    { id: 'bulb', type: 'circle', cx: 400, cy: 120, r: 36, fill: '#E8956E' },
    { id: 'wireL', type: 'line', x1: 360, y1: 350, x2: 360, y2: 120, stroke: '#1A1A1F', strokeWidth: 4 },
    { id: 'wireR', type: 'line', x1: 440, y1: 350, x2: 440, y2: 120, stroke: '#1A1A1F', strokeWidth: 4 },
    { id: 'label', type: 'text', x: 400, y: 410, text: { en: 'Current flows', ur: 'کرنٹ بہتا ہے' }, fontSize: 20 },
  ],
  steps: [
    {
      narration: { en: 'A battery is the energy source.', ur: 'بیٹری توانائی کا ذریعہ ہے۔' },
      durationMs: 2500,
      ops: [{ op: 'fadeIn', target: 'battery' }],
    },
    {
      narration: { en: 'Wires connect it to the bulb.', ur: 'تاریں اسے بلب سے جوڑتی ہیں۔' },
      durationMs: 2500,
      ops: [
        { op: 'fadeIn', target: 'wireL' },
        { op: 'fadeIn', target: 'wireR' },
        { op: 'fadeIn', target: 'bulb' },
      ],
    },
    {
      narration: { en: 'Current flows and the bulb lights up.', ur: 'کرنٹ بہتا ہے اور بلب روشن ہوتا ہے۔' },
      durationMs: 3000,
      ops: [
        { op: 'highlight', target: 'bulb', color: '#E8956E' },
        { op: 'fadeIn', target: 'label' },
        { op: 'zoom', cx: 400, cy: 120, scale: 1.4 },
      ],
    },
  ],
});

interface TopicContent {
  title: string;
  title_ur: string | null;
  explanation: string;
  explanation_ur: string | null;
  subject_name?: string | null;
  class_level?: number | null;
}

function buildPrompt(
  topic: TopicContent,
  previousError?: unknown,
  previousSpec?: unknown,
): string {
  const parts: string[] = [];
  parts.push(SPEC_RULES);
  parts.push('\n--- A SHORT VALID EXAMPLE (shape reference only) ---\n' + EXAMPLE_SPEC);
  parts.push(
    '\n--- TOPIC TO ANIMATE ---\n' +
      JSON.stringify(
        {
          title_en: topic.title,
          title_ur: topic.title_ur,
          explanation_en: topic.explanation,
          explanation_ur: topic.explanation_ur,
          subject: topic.subject_name ?? null,
          class_level: topic.class_level ?? null,
        },
        null,
        2,
      ),
  );

  if (previousError) {
    parts.push(
      '\n--- YOUR PREVIOUS OUTPUT FAILED VALIDATION ---\n' +
        'It did not match the required schema. Validation errors:\n' +
        JSON.stringify(previousError, null, 2) +
        (previousSpec
          ? '\nThe invalid spec you produced was:\n' + JSON.stringify(previousSpec)
          : '') +
        '\nReturn a corrected spec that fixes every error above. JSON ONLY.',
    );
  }

  parts.push(
    '\nNow produce the JSON animation spec for the topic above. ' +
      'Make it scientifically accurate, age-appropriate, and visually clear. JSON ONLY.',
  );

  return parts.join('\n');
}

// ── Gemini call ───────────────────────────────────────────────────────────────

type GeminiAttempt =
  | { ok: true; spec: unknown }
  | { ok: false; status: number; retryable: boolean; detail: string };

// One single call to one model.
async function callGeminiOnce(
  apiKey: string,
  model: string,
  prompt: string,
): Promise<GeminiAttempt> {
  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=` +
    encodeURIComponent(apiKey);

  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: GEMINI_TEMPERATURE,
        },
      }),
    });
  } catch (e) {
    // Network/timeout — worth retrying.
    return { ok: false, status: 0, retryable: true, detail: String((e as Error).message) };
  }

  if (!res.ok) {
    const detail = await res.text();
    return {
      ok: false,
      status: res.status,
      retryable: RETRYABLE_STATUS.has(res.status),
      detail,
    };
  }

  const data = await res.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    // Empty (e.g. safety block) — a different model may comply, but not worth
    // retrying the SAME model, so mark non-retryable.
    return { ok: false, status: 200, retryable: false, detail: 'empty_response' };
  }

  try {
    return { ok: true, spec: JSON.parse(text) };
  } catch {
    return { ok: false, status: 200, retryable: false, detail: 'not_json' };
  }
}

// Try each model in the fallback chain; retry retryable failures (503/429/…)
// with backoff before moving on. Returns the spec AND the model that produced it.
async function callGemini(
  apiKey: string,
  prompt: string,
): Promise<{ spec: unknown; model: string }> {
  let lastStatus = 0;
  let lastDetail = 'unknown';

  for (const model of GEMINI_MODELS) {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS_PER_MODEL; attempt++) {
      const r = await callGeminiOnce(apiKey, model, prompt);
      if (r.ok) return { spec: r.spec, model };

      lastStatus = r.status;
      lastDetail = (r.detail ?? '').slice(0, 200);
      console.error(
        `[generate-animation] ${model} attempt ${attempt} failed: ${r.status} ${lastDetail}`,
      );

      // Non-retryable on this model → stop retrying it, fall through to next model.
      if (!r.retryable) break;
      // Retryable → wait a bit (1.5s, 3s, …) then try again.
      if (attempt < MAX_ATTEMPTS_PER_MODEL) await sleep(attempt * 1500);
    }
  }

  throw new Error(`all_models_failed (last ${lastStatus}: ${lastDetail})`);
}

// ── Handler ─────────────────────────────────────────────────────────────────

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  // 1. Env
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY');
  const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
  if (!SUPABASE_URL || !SERVICE_ROLE || !ANON_KEY) {
    console.error('[generate-animation] missing supabase env vars');
    return json({ error: 'server_error' }, 500);
  }
  if (!GEMINI_API_KEY) {
    console.error('[generate-animation] missing GEMINI_API_KEY secret');
    return json({ error: 'missing_gemini_key' }, 500);
  }

  // 2. Authenticate caller. Extract the bearer token and validate it EXPLICITLY
  // via getUser(token) — more reliable than relying on the client's global
  // Authorization header (which doesn't always resolve a user without a stored
  // session).
  const authHeader = req.headers.get('authorization');
  if (!authHeader) return json({ error: 'unauthorized', detail: 'no_auth_header' }, 401);

  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return json({ error: 'unauthorized', detail: 'empty_token' }, 401);

  const caller = createClient(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: callerData, error: callerErr } = await caller.auth.getUser(token);
  if (callerErr || !callerData?.user) {
    return json(
      { error: 'unauthorized', detail: callerErr?.message ?? 'getuser_no_user' },
      401,
    );
  }
  const callerId = callerData.user.id;

  // 3. Service-role client
  const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 4. Verify caller is super_admin
  const { data: profile, error: profileErr } = await admin
    .from('users')
    .select('id, role')
    .eq('id', callerId)
    .maybeSingle();
  if (profileErr || !profile) return json({ error: 'unauthorized' }, 401);
  if (profile.role !== 'super_admin') return json({ error: 'forbidden' }, 403);

  // 5. Parse body
  let body: { topic_id?: unknown; previous_error?: unknown; previous_spec?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'invalid_request' }, 400);
  }
  if (typeof body.topic_id !== 'string' || !body.topic_id) {
    return json({ error: 'invalid_request' }, 400);
  }

  // 6. Read topic content (+ subject/class context)
  const { data: topic, error: topicErr } = await admin
    .from('topics')
    .select(
      'id, title, title_ur, explanation, explanation_ur, ' +
        'chapter:chapters(id, subject:subjects(name, class_level))',
    )
    .eq('id', body.topic_id)
    .maybeSingle();
  if (topicErr) {
    console.error('[generate-animation] topic lookup failed:', topicErr.message);
    return json({ error: 'server_error' }, 500);
  }
  if (!topic) return json({ error: 'topic_not_found' }, 404);

  const subject = (topic as Record<string, any>).chapter?.subject ?? null;
  const content: TopicContent = {
    title: topic.title,
    title_ur: topic.title_ur,
    explanation: topic.explanation,
    explanation_ur: topic.explanation_ur,
    subject_name: subject?.name ?? null,
    class_level: subject?.class_level ?? null,
  };

  // 7. Build prompt + call Gemini (with retry + model fallback)
  const prompt = buildPrompt(content, body.previous_error, body.previous_spec);
  let result: { spec: unknown; model: string };
  try {
    result = await callGemini(GEMINI_API_KEY, prompt);
  } catch (e) {
    return json({ error: 'generation_failed', detail: String((e as Error).message) }, 502);
  }

  // 8. Return raw spec + the model that actually produced it — caller validates
  //    (Zod) and stores.
  return json({ spec: result.spec, model: result.model });
});
