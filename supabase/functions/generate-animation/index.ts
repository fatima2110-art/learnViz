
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

const HTML_CSS_JS_RULES = `
You generate ONE JSON containing raw HTML, CSS, and JavaScript code for an educational science/math topic animation.
Output JSON ONLY (no markdown formatting like \`\`\`json, no commentary).
The JSON MUST match this exact shape:

{
  "type": "html_css_js",
  "meta": { "title": { "en": string, "ur": string } },
  "html": string,        // The HTML elements to go in <body> (excluding <html>, <head>, <body> tags). Must contain the layout and elements of the topic.
  "css": string,         // CSS stylesheet. Style the layout, components, and animations. Do NOT use Tailwind CSS. You MUST use Bootstrap 5 classes or write custom CSS for rich aesthetics, layouts, and animations. Keep it visually stunning and premium.
  "javascript": string,  // JavaScript code to control interactivity, event handlers, animations, or dynamic simulations.
  "narration": { "en": string, "ur": string } // A brief English and Urdu narration/explanation text that summarizes what the animation displays.
}

RULES:
- Do NOT include any title headers, explanation text, or custom play/pause/stop/reset buttons inside the HTML. The host container player handles all playback control buttons and headers. The generated HTML should only contain the visual layout and simulation itself.
- Bootstrap 5 classes are allowed, but do NOT use Tailwind CSS classes.
- Ensure the animation/simulation is visually stunning, responsive, interactive, and clear for students (grades 9-12).
- The JavaScript should implement interactive features by letting students click directly on simulated components or use slider controls to modify variables.
- Do not use emojis in any output of the code.
- Provide real, correct Urdu translation in the narration and labels.
`.trim();

const EXAMPLE_HTML_CSS_JS = JSON.stringify({
  type: "html_css_js",
  meta: { title: { en: "Simple Circuit", ur: "سادہ برقی دائرہ" } },
  html: '<div class="d-flex flex-column align-items-center justify-content-center p-3"><div class="circuit-container position-relative bg-light border rounded-4" style="width: 320px; height: 220px; box-shadow: 0 8px 32px rgba(16,185,129,0.08);"><div id="bulb" class="position-absolute top-0 start-50 translate-middle-x bg-secondary rounded-circle" style="width: 48px; height: 48px; border: 3px solid #E2E8F0; cursor: pointer; transition: all 0.3s ease;"></div><div id="switch" class="position-absolute bottom-0 start-50 translate-middle-x bg-danger" style="width: 36px; height: 12px; border: 2px solid #E2E8F0; cursor: pointer; transform: rotate(-30deg); transform-origin: left center; transition: all 0.3s ease;"></div><div id="battery" class="position-absolute top-50 start-0 translate-middle-y bg-success text-white px-2 py-0.5 rounded" style="transform: rotate(-90deg); font-size: 10px; font-weight: bold;">BATTERY</div></div></div>',
  css: '.circuit-container { background-color: #fbfaf7; } .glow { background-color: #ffd700 !important; box-shadow: 0 0 25px #ffd700; border-color: #ffc107 !important; } .closed-switch { transform: rotate(0deg) !important; background-color: #198754 !important; }',
  javascript: 'const bulb = document.getElementById("bulb"); const sw = document.getElementById("switch"); let isOn = false; function toggle() { isOn = !isOn; if (isOn) { bulb.classList.add("glow"); sw.classList.add("closed-switch"); } else { bulb.classList.remove("glow"); sw.classList.remove("closed-switch"); } } bulb.addEventListener("click", toggle); sw.addEventListener("click", toggle);',
  narration: { en: "Click the switch or the bulb to close the circuit and watch the current light up the bulb.", ur: "سرکٹ کو بند کرنے اور کرنٹ کے ذریعے بلب کو روشن کرنے کے لیے سوئچ یا بلب پر کلک کریں۔" }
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
  customPrompt?: string,
): string {
  const parts: string[] = [];
  parts.push(HTML_CSS_JS_RULES);
  parts.push('\n--- A VALID HTML/CSS/JS EXAMPLE ---\n' + EXAMPLE_HTML_CSS_JS);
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

  if (customPrompt) {
    parts.push(
      '\n--- SUPERADMIN CUSTOM INSTRUCTIONS (PRIORITIZE AND OBEY THESE) ---\n' +
      'CRITICAL: Animate this concept using custom HTML, CSS, and JS. Obey these instructions:\n' +
      customPrompt,
    );
  }

  if (previousError) {
    parts.push(
      '\n--- YOUR PREVIOUS OUTPUT FAILED VALIDATION ---\n' +
      'Validation errors:\n' +
      JSON.stringify(previousError, null, 2) +
      (previousSpec
        ? '\nThe invalid response you produced was:\n' + JSON.stringify(previousSpec)
        : '') +
      '\nReturn a corrected JSON that matches the HTML, CSS, JS animation schema structure. JSON ONLY.',
    );
  }

  parts.push(
    '\nNow produce the HTML/CSS/JS animation code JSON for the topic above. ' +
    'Make it interactive, educational, scientifically accurate, and visually stunning. JSON ONLY.',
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
  let body: {
    topic_id?: unknown;
    previous_error?: unknown;
    previous_spec?: unknown;
    custom_prompt?: unknown;
    topic_content?: unknown;
  };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'invalid_request' }, 400);
  }
  if (typeof body.topic_id !== 'string' || !body.topic_id) {
    return json({ error: 'invalid_request' }, 400);
  }

  let content: TopicContent;
  if (body.topic_content) {
    content = body.topic_content as TopicContent;
  } else {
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
    content = {
      title: topic.title,
      title_ur: topic.title_ur,
      explanation: topic.explanation,
      explanation_ur: topic.explanation_ur,
      subject_name: subject?.name ?? null,
      class_level: subject?.class_level ?? null,
    };
  }

  // 7. Build prompt + call Gemini (with retry + model fallback)
  const prompt = buildPrompt(
    content,
    body.previous_error,
    body.previous_spec,
    typeof body.custom_prompt === 'string' ? body.custom_prompt : undefined,
  );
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
