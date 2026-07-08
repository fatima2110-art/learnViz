// ============================================================================
// supabase/functions/generate-simulation/index.ts
// VisioLab — AI drafting of a PURE JS simulation model class.
// ----------------------------------------------------------------------------
// super_admin posts a simulation spec; we ask Gemini to write ONE pure model
// class following the universal interface, whose getState() returns DECLARATIVE
// draw primitives (data only) from a fixed whitelist. We return the code as
// text. We NEVER store or execute it — the client statically validates it, runs
// it in a Web Worker sandbox, checks invariants, and a human approves before it
// is ever persisted.
//
// Mirrors generate-animation for auth + Gemini model-fallback + CORS.
// Provider is swappable via env (defaults to the already-configured Gemini key).
// ============================================================================

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite'];
const GEMINI_TEMPERATURE = 0.2; // low — we want correct, deterministic code
const MAX_ATTEMPTS_PER_MODEL = 2;
const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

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

// ── The contract the model MUST follow ──────────────────────────────────────
const INTERFACE_CONTRACT = `
Every simulation is ONE pure JavaScript class named exactly \`Model\` with this interface:
  constructor(config)          // config is an object; provide sensible defaults
  this.params                  // { key: { value, min, max, step, label } }  (student-controllable)
  setParam(key, value)         // clamp value into [min, max] and store it
  step(dt)                     // advance the sim by dt SECONDS; ALL physics rules live here
  reset()                      // re-seed initial state; keep current param values
  getReadouts()                // return [{ key, label, value }] of derived DISPLAY strings
  getState()                   // return the DECLARATIVE draw payload (see below)

HARD RULES:
- Output ONE class only. NO React, NO imports/exports, NO require.
- NO window/document/fetch/eval/Function/globalThis/self/postMessage/setTimeout/localStorage.
- NO DOM and NO network. Pure computation only.
- Do NOT allocate inside step() on the hot path — preallocate typed arrays in the constructor.
- NEVER write any drawing/canvas code. The "look" is DATA returned by getState(), nothing else.
`.trim();

const DRAW_SPEC = `
getState() MUST return: { width:Number>0, height:Number>0, shapes:[ ...primitives ] }
Coordinates are in your own model units in [0..width] x [0..height]; the renderer scales them.

ALLOWED primitive types (and their required numeric fields):
  { type:'circle',   x, y, r }
  { type:'line',     x1, y1, x2, y2 }
  { type:'rect',     x, y, w, h }
  { type:'arrow',    x1, y1, x2, y2 }
  { type:'polyline', points:[x0,y0,x1,y1,...] }     // open path
  { type:'polygon',  points:[x0,y0,x1,y1,...] }     // closed, fillable
  { type:'text',     x, y, text:String }

Each primitive MAY include an OPTIONAL "style" object using ONLY these keys (plain data, no code):
  fill:Color, stroke:Color, strokeWidth:Number, opacity:0..1,
  lineDash:[Number,...], lineCap:'butt'|'round'|'square', lineJoin:'miter'|'round'|'bevel',
  gradient:{ type:'linear', x1,y1,x2,y2, stops:[{offset:0..1,color}] }
           | { type:'radial', x1,y1,r1, x2,y2,r2, stops:[...] },
  glow:{ color, blur, offsetX?, offsetY? }   (same shape as shadow),
  shadow:{ color, blur, offsetX?, offsetY? },
  font:String, textAlign:'left'|'right'|'center'
Colors are CSS color strings. Style is OPTIONAL — sensible defaults are used when omitted.
Do NOT invent any other primitive type or style key: unknown keys make the whole sim REJECTED.
`.trim();

// A worked example: diffusion, emitting styled draw primitives.
const EXAMPLE = `
--- WORKED EXAMPLE (study the STYLE and the getState() draw payload) ---
class Model {
  constructor(config = {}) {
    this.w = 600; this.h = 400; this.n = 120; this.base = 70;
    this.params = { temperature: { value: 5, min: 1, max: 10, step: 1, label: 'Temperature' } };
    this.x = new Float64Array(this.n); this.y = new Float64Array(this.n);
    this.vx = new Float64Array(this.n); this.vy = new Float64Array(this.n);
    this.reset();
  }
  setParam(k, v) { const p = this.params[k]; if (p) p.value = Math.min(p.max, Math.max(p.min, v)); }
  reset() {
    for (let i = 0; i < this.n; i++) {
      this.x[i] = 4 + Math.random() * (this.w / 2 - 8);
      this.y[i] = 4 + Math.random() * (this.h - 8);
      const a = Math.random() * Math.PI * 2; this.vx[i] = Math.cos(a); this.vy[i] = Math.sin(a);
    }
  }
  step(dt) {
    if (dt > 0.05) dt = 0.05;
    const d = this.base * (this.params.temperature.value / 5) * dt;
    for (let i = 0; i < this.n; i++) {
      let px = this.x[i] + this.vx[i] * d, py = this.y[i] + this.vy[i] * d;
      if (px < 0) { px = -px; this.vx[i] = -this.vx[i]; } else if (px > this.w) { px = 2*this.w - px; this.vx[i] = -this.vx[i]; }
      if (py < 0) { py = -py; this.vy[i] = -this.vy[i]; } else if (py > this.h) { py = 2*this.h - py; this.vy[i] = -this.vy[i]; }
      this.x[i] = Math.min(this.w, Math.max(0, px)); this.y[i] = Math.min(this.h, Math.max(0, py));
    }
  }
  getReadouts() {
    let left = 0; for (let i = 0; i < this.n; i++) if (this.x[i] < this.w / 2) left++;
    return [{ key: 'left', label: 'Left half', value: Math.round(left / this.n * 100) + '%' }];
  }
  getState() {
    const shapes = [
      { type: 'line', x1: this.w/2, y1: 0, x2: this.w/2, y2: this.h, style: { stroke: '#EBE8E2', lineDash: [6,6] } },
    ];
    for (let i = 0; i < this.n; i++) {
      shapes.push({ type: 'circle', x: this.x[i], y: this.y[i], r: 3.5,
        style: { fill: '#3B5BDB', glow: { color: '#3B5BDB', blur: 6 } } });
    }
    return { width: this.w, height: this.h, shapes };
  }
}
`.trim();

interface SimSpec {
  label?: string;
  sim_key?: string;
  description?: string;
  params?: unknown;
  readouts?: unknown;
  invariants?: unknown;
}

function buildPrompt(spec: SimSpec, previousError?: unknown, previousCode?: unknown): string {
  const parts: string[] = [];
  parts.push('You are an expert physics-simulation engineer. Write ONE pure JS model class.');
  parts.push(INTERFACE_CONTRACT);
  parts.push(DRAW_SPEC);
  parts.push(EXAMPLE);
  parts.push(
    '--- SIMULATION TO BUILD ---\n' +
      JSON.stringify(
        {
          label: spec.label ?? null,
          sim_key: spec.sim_key ?? null,
          physics_description: spec.description ?? null,
          parameters: spec.params ?? [],
          readouts: spec.readouts ?? [],
          invariants_to_uphold: spec.invariants ?? [],
        },
        null,
        2,
      ),
  );
  if (previousError) {
    parts.push(
      '--- YOUR PREVIOUS ATTEMPT FAILED ---\n' +
        JSON.stringify(previousError, null, 2) +
        (previousCode ? '\nThe code you produced was:\n' + String(previousCode) : '') +
        '\nFix ALL of the above.',
    );
  }
  parts.push(
    'Return STRICT JSON ONLY, no markdown, of the exact shape: { "model_code": "<the full class source as a single string>" }. ' +
      'The class MUST be named Model. Make the physics scientifically correct and match the parameters/readouts requested.',
  );
  return parts.join('\n\n');
}

type Attempt =
  | { ok: true; code: string }
  | { ok: false; status: number; retryable: boolean; detail: string };

async function callGeminiOnce(apiKey: string, model: string, prompt: string): Promise<Attempt> {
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
        generationConfig: { responseMimeType: 'application/json', temperature: GEMINI_TEMPERATURE },
      }),
    });
  } catch (e) {
    return { ok: false, status: 0, retryable: true, detail: String((e as Error).message) };
  }
  if (!res.ok) {
    return { ok: false, status: res.status, retryable: RETRYABLE_STATUS.has(res.status), detail: await res.text() };
  }
  const data = await res.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return { ok: false, status: 200, retryable: false, detail: 'empty_response' };
  try {
    const parsed = JSON.parse(text);
    const code = typeof parsed?.model_code === 'string' ? parsed.model_code : null;
    if (!code) return { ok: false, status: 200, retryable: false, detail: 'no_model_code_field' };
    return { ok: true, code };
  } catch {
    return { ok: false, status: 200, retryable: false, detail: 'not_json' };
  }
}

async function callGemini(apiKey: string, prompt: string): Promise<{ code: string; model: string }> {
  let lastStatus = 0;
  let lastDetail = 'unknown';
  for (const model of GEMINI_MODELS) {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS_PER_MODEL; attempt++) {
      const r = await callGeminiOnce(apiKey, model, prompt);
      if (r.ok) return { code: r.code, model };
      lastStatus = r.status;
      lastDetail = (r.detail ?? '').slice(0, 200);
      console.error(`[generate-simulation] ${model} attempt ${attempt}: ${r.status} ${lastDetail}`);
      if (!r.retryable) break;
      if (attempt < MAX_ATTEMPTS_PER_MODEL) await sleep(attempt * 1500);
    }
  }
  throw new Error(`all_models_failed (last ${lastStatus}: ${lastDetail})`);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY');
  const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
  if (!SUPABASE_URL || !SERVICE_ROLE || !ANON_KEY) return json({ error: 'server_error' }, 500);
  if (!GEMINI_API_KEY) return json({ error: 'missing_gemini_key' }, 500);

  // Authenticate + authorize (super_admin only).
  const authHeader = req.headers.get('authorization');
  if (!authHeader) return json({ error: 'unauthorized', detail: 'no_auth_header' }, 401);
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return json({ error: 'unauthorized', detail: 'empty_token' }, 401);

  const caller = createClient(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: callerData, error: callerErr } = await caller.auth.getUser(token);
  if (callerErr || !callerData?.user) return json({ error: 'unauthorized' }, 401);

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: profile, error: profileErr } = await admin
    .from('users')
    .select('id, role')
    .eq('id', callerData.user.id)
    .maybeSingle();
  if (profileErr || !profile) return json({ error: 'unauthorized' }, 401);
  if (profile.role !== 'super_admin') return json({ error: 'forbidden' }, 403);

  // Parse spec.
  let body: { spec?: SimSpec; previous_error?: unknown; previous_code?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'invalid_request' }, 400);
  }
  if (!body.spec || typeof body.spec !== 'object') return json({ error: 'invalid_request', field: 'spec' }, 400);

  const prompt = buildPrompt(body.spec, body.previous_error, body.previous_code);
  let result: { code: string; model: string };
  try {
    result = await callGemini(GEMINI_API_KEY, prompt);
  } catch (e) {
    return json({ error: 'generation_failed', detail: String((e as Error).message) }, 502);
  }

  // Return code as text — never stored/executed here. Client validates + sandboxes.
  return json({ model_code: result.code, model: result.model });
});
