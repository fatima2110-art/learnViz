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

// ── LLM provider switch ────────────────────────────────────────────────────
interface LLMOptions {
  system: string;
  userText: string;
  imageBase64?: string | null;
  maxTokens?: number;
  temperature?: number;
}

const PROVIDER = (Deno.env.get('LLM_PROVIDER') || 'fireworks').toLowerCase();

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
      temperature: opts.temperature ?? 0.3,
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
      temperature: opts.temperature ?? 0.3,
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

// ── Auth gate: super_admin only ──────────────────────────────────────────────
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

    const systemPrompt = `You are an expert educational curriculum developer, instructional designer, and UI/UX specialist for interactive digital simulations. 
Your task is to analyze the provided topic, grade level, and any reference images or initial ideas, and generate a comprehensive, professional, and highly detailed set of requirements for an interactive HTML5 simulation.

DO NOT output any internal thinking process, reasoning, or conversational filler. Provide ONLY the final requested output.`;

    let promptText = `I am building an interactive HTML5 science simulation for:
Subject: ${subject}
Class/Grade: ${className}
Topic Name: ${topic}
`;

    if (imageBase64) promptText += `I have provided an image/diagram of the concept or desired layout. Analyze it and extract all relevant variables, UI controls, graphs, and visual components shown or implied. `;
    
    if (existingDetails && existingDetails.trim().length > 0) {
      promptText += `
The user's initial ideas:
"${existingDetails}"
Use the image (if any) and these ideas to produce a refined, comprehensive list of specific interactive elements, variables, controls, and visual outputs that MUST be included. `;
    } else {
      promptText += `
Generate a comprehensive and detailed set of requirements for this simulation. `;
    }

    promptText += `
Please structure your output using the following categories:
1. **Core Scientific/Educational Concepts**: What exactly needs to be simulated? What are the underlying physics, biology, or chemistry principles?
2. **Interactive Controls & Variables**: List specific sliders, buttons, or toggles needed (e.g., "Gravity slider (0-20 m/s²)", "Start/Pause button", "Toggle air resistance").
3. **Visual Elements & UI/UX Design**: Describe the visual layout. What should the canvas show? How should the controls be styled? (e.g., "Modern, clean UI with custom-styled sliders", "Real-time data readouts next to the canvas", "Color-coded particles").
4. **Simulation Behavior & Physics**: How should the elements move or react? (e.g., "Particles should bounce with accurate elastic collisions", "Pendulum should slow down based on friction coefficient").
5. **Educational Annotations**: What on-canvas labels, arrows, or dynamic text should be displayed to help students understand the concept?

Keep the output purely technical and focused on simulation requirements. Start directly with the structured requirements.`;

    let text = await callLLM({
      system: systemPrompt,
      userText: promptText,
      imageBase64: imageBase64 || null,
      maxTokens: 1500,
      temperature: 0.3,
    });

    // Clean up any accidental thinking tags
    text = text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    text = text.replace(/Thinking Process:[\s\S]*?(?=Interactive elements|Controls|Sliders|Requirements|- 1|Core Scientific)/gi, '').trim();

    return new Response(JSON.stringify({ suggestions: text }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});