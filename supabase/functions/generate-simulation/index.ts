// ============================================================================
// supabase/functions/generate-simulation/index.ts  (SELF-CONTAINED)
// All shared code (CORS + LLM provider switch + super_admin auth) is inlined
// here so this single file can be pasted into the Supabase Dashboard editor
// and deployed without any ../_shared imports.
// ============================================================================
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

// ── CORS ────────────────────────────────────────────────────────────────────
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// ── LLM provider switch (Gemini default, Fireworks path inactive) ────────────
interface LLMOptions {
  system: string;
  userText: string;
  imageBase64?: string | null; // full data URL e.g. "data:image/png;base64,AAAA..."
  maxTokens?: number;
  temperature?: number;
}

const PROVIDER = (Deno.env.get('LLM_PROVIDER') || 'gemini').toLowerCase();

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } {
  const m = /^data:(.+?);base64,(.*)$/s.exec(dataUrl);
  if (m) return { mimeType: m[1], base64: m[2] };
  return { mimeType: 'image/png', base64: dataUrl };
}

function stripCodeFences(s: string): string {
  let out = (s || '').trim();
  out = out.replace(/^```(?:html)?\s*/i, '');
  out = out.replace(/\s*```$/i, '');
  return out.trim();
}

async function callLLM(opts: LLMOptions): Promise<string> {
  return PROVIDER === 'fireworks' ? callFireworks(opts) : callGemini(opts);
}

async function callGemini(opts: LLMOptions): Promise<string> {
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set in Edge Function secrets.');
  const model = Deno.env.get('GEMINI_MODEL') || 'gemini-2.5-flash';

  const parts: any[] = [{ text: opts.userText }];
  if (opts.imageBase64) {
    const { mimeType, base64 } = parseDataUrl(opts.imageBase64);
    parts.push({ inlineData: { mimeType, data: base64 } });
  }

  const body = {
    systemInstruction: { parts: [{ text: opts.system }] },
    contents: [{ role: 'user', parts }],
    generationConfig: {
      maxOutputTokens: opts.maxTokens ?? 8192,
      temperature: opts.temperature ?? 0.1,
    },
  };

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || JSON.stringify(data.error));
  const text = (data?.candidates?.[0]?.content?.parts || [])
    .map((p: any) => p.text).filter(Boolean).join('');
  if (!text) throw new Error('Empty response from Gemini (possibly blocked or truncated).');
  return text;
}

async function callFireworks(opts: LLMOptions): Promise<string> {
  const apiKey = Deno.env.get('FIREWORKS_API_KEY');
  if (!apiKey) throw new Error('FIREWORKS_API_KEY is not set in Edge Function secrets.');
  const model = Deno.env.get('FIREWORKS_MODEL') || 'accounts/fireworks/models/qwen3p7-plus';

  let userContent: any = opts.userText;
  if (opts.imageBase64) {
    userContent = [
      { type: 'text', text: opts.userText },
      { type: 'image_url', image_url: { url: opts.imageBase64 } },
    ];
  }

  const res = await fetch('https://api.fireworks.ai/inference/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      max_tokens: opts.maxTokens ?? 8192,
      temperature: opts.temperature ?? 0.1,
      messages: [
        { role: 'system', content: opts.system },
        { role: 'user', content: userContent },
      ],
    }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || JSON.stringify(data.error));
  const text = data?.choices?.[0]?.message?.content ?? '';
  if (!text) throw new Error('Empty response from Fireworks.');
  return text;
}

// ── Auth gate: super_admin only (spends the Gemini/LLM key) ──────────────────
function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

type AuthResult = { ok: true; userId: string } | { ok: false; response: Response };

async function requireSuperAdmin(req: Request): Promise<AuthResult> {
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
  const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY');
  if (!SUPABASE_URL || !SERVICE_ROLE || !ANON_KEY) {
    return { ok: false, response: jsonResponse({ error: 'server_error' }, 500) };
  }

  const authHeader = req.headers.get('authorization');
  if (!authHeader) return { ok: false, response: jsonResponse({ error: 'unauthorized' }, 401) };
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return { ok: false, response: jsonResponse({ error: 'unauthorized' }, 401) };

  const caller = createClient(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: callerData, error: callerErr } = await caller.auth.getUser(token);
  if (callerErr || !callerData?.user) return { ok: false, response: jsonResponse({ error: 'unauthorized' }, 401) };

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: profile, error: profileErr } = await admin
    .from('users')
    .select('id, role')
    .eq('id', callerData.user.id)
    .maybeSingle();
  if (profileErr || !profile) return { ok: false, response: jsonResponse({ error: 'unauthorized' }, 401) };
  if (profile.role !== 'super_admin') return { ok: false, response: jsonResponse({ error: 'forbidden' }, 403) };

  return { ok: true, userId: callerData.user.id };
}

// ── Handler ──────────────────────────────────────────────────────────────────
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const auth = await requireSuperAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    const { subject, className, topic, details, customPrompt, imageBase64, existingCode, updateTarget } = await req.json();

    const systemPrompt = `You are an expert ${subject || 'educational'} developer and subject specialist, creating interactive animations specifically tailored for ${className || 'students'}.
Generate a single-file HTML (containing internal CSS and JS) that simulates the requested topic for the given subject. Ensure the complexity, language, and conceptual depth are perfectly suited for ${className || 'the target grade level'}.
Guidelines:
- Return ONLY valid HTML. Do not include markdown formatting like \`\`\`html.
- Include a <canvas> if needed.
- You may use CDNs for libraries: p5.js (2D Physics/Bio), Three.js (3D), or Matter.js (2D collision).
- CRITICAL DESIGN RULE: The simulation MUST use a bright, clean Light Theme by default (white/very light gray backgrounds, dark legible text, bright visible colors). Do NOT generate dark mode unless explicitly requested.
- CRITICAL: Keep CSS extremely minimal and concise.
- CRITICAL: Keep JavaScript concise.
- CRITICAL: Do NOT truncate the code. Output MUST end with </html>.
CRITICAL REQUIREMENT 1: You MUST include a detailed step-by-step text description wrapped in <div id='visiolab-description'>...</div>. Do NOT put the description anywhere else. Use engaging HTML formatting (<h2>,<h3>,<p>,<ul>,<li>) with colored highlights, borders, soft backgrounds.
CRITICAL REQUIREMENT 2: DO NOT use any emojis or icons.
CRITICAL REQUIREMENT 3: The simulation MUST be fully responsive to any screen size. Dynamically resize any <canvas> via window resize listeners, use flexbox/grid and relative units, hide body scrollbars, prevent overflow.`;

    let promptText = "";
    if (existingCode) {
      promptText = `Here is the existing code for a simulation about ${topic} (${subject}):\n\n\`\`\`html\n${existingCode}\n\`\`\`\n\nCRITICAL INSTRUCTIONS FOR UPDATING:\n1. Apply ONLY the changes requested below.\n2. DO NOT make unasked changes, hallucinate features, alter design/colors/layout unless instructed.\n3. Preserve all previous functionality, structure, and logic exactly.\n4. Return ONLY complete valid HTML, no markdown.\n`;
      if (updateTarget === 'description') {
        promptText += `\n5. TARGET CONSTRAINT: ONLY update the <div id='visiolab-description'> text. Do NOT change any simulation CSS/JS/canvas logic.`;
      } else if (updateTarget === 'simulation') {
        promptText += `\n5. TARGET CONSTRAINT: ONLY update the simulation logic/graphics/CSS/layout. Keep <div id='visiolab-description'> exactly as-is.`;
      } else {
        promptText += `\n5. TARGET CONSTRAINT: You may update both the simulation code and the description.`;
      }
      promptText += `\n\nUpdate Prompt:\n${customPrompt}`;
    } else {
      promptText = `Subject: ${subject}\nTopic: ${topic}\n\nPlease generate a simple and concise interactive simulation HTML.`;
      if (details && details.trim()) promptText += `\n\nSpecific Details/Requirements:\n${details.trim()}`;
      if (customPrompt && customPrompt.trim()) promptText += `\n\nCustomization/Styling Prompt:\n${customPrompt.trim()}`;
      if (imageBase64) promptText += `\n\nHere is a sample reference image for the simulation.`;
    }

    // image only on fresh generation (matches original behavior)
    const raw = await callLLM({
      system: systemPrompt,
      userText: promptText,
      imageBase64: (imageBase64 && !existingCode) ? imageBase64 : null,
      maxTokens: 8192,
      temperature: 0.1,
    });

    const code_payload = stripCodeFences(raw);
    return new Response(JSON.stringify({ code_payload }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
