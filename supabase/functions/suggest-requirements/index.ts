// ============================================================================
// supabase/functions/suggest-requirements/index.ts  (SELF-CONTAINED)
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
  imageBase64?: string | null;
  maxTokens?: number;
  temperature?: number;
}

const PROVIDER = (Deno.env.get('LLM_PROVIDER') || 'gemini').toLowerCase();

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } {
  const m = /^data:(.+?);base64,(.*)$/s.exec(dataUrl);
  if (m) return { mimeType: m[1], base64: m[2] };
  return { mimeType: 'image/png', base64: dataUrl };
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
    const { subject, className, topic, existingDetails, imageBase64 } = await req.json();
    if (!topic) throw new Error("Topic is required.");

    const systemPrompt = `You are an expert ${subject || 'educational'} curriculum developer and instructional designer specializing in highly interactive digital simulations for ${className || 'students'}. DO NOT output any internal thinking process, reasoning, or "Thinking Process" headers. Provide ONLY the final requested output.`;

    let promptText = `I am building an interactive HTML5 science simulation for:\nSubject: ${subject}\nClass/Grade: ${className}\nTopic Name: ${topic}\n\n`;
    if (imageBase64) promptText += `I have provided an image/diagram of the concept or desired layout. Analyze it and extract all relevant variables, UI controls (sliders/buttons), graphs, and visual components shown or implied. `;
    if (existingDetails && existingDetails.trim().length > 0) {
      promptText += `\nThe user's initial ideas:\n"${existingDetails}"\n\nUse the image (if any) and these ideas to produce a refined, comprehensive list of specific interactive elements, variables, controls, and visual outputs that MUST be included. `;
    } else {
      promptText += `\nGenerate a concise, comma-separated list or short bulleted paragraph of specific interactive elements, variables, controls, and visual outputs that MUST be included. `;
    }
    promptText += `\n\nKeep it purely technical simulation requirements. No greetings, filler, or thinking process. Start directly with the requirements.`;

    let text = await callLLM({
      system: systemPrompt,
      userText: promptText,
      imageBase64: imageBase64 || null,
      maxTokens: 1500,
      temperature: 0.3,
    });

    text = text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    text = text.replace(/Thinking Process:[\s\S]*?(?=Interactive elements|Controls|Sliders|Requirements|- 1)/gi, '').trim();

    return new Response(JSON.stringify({ suggestions: text }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
