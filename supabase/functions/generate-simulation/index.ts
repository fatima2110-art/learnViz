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
  imageBase64?: string | null; 
  maxTokens?: number;
  temperature?: number;
  model?: string | null; 
}

const PROVIDER = (Deno.env.get('LLM_PROVIDER') || 'fireworks').toLowerCase();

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
      temperature: opts.temperature ?? 0.2,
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
  const model = opts.model || Deno.env.get('FIREWORKS_MODEL') || 'accounts/fireworks/models/qwen3p7-plus';
  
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
      temperature: opts.temperature ?? 0.2,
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
    const { subject, className, topic, details, customPrompt, imageBase64, existingCode, updateInstruction, updateTarget, modelUrl, llmModel } = await req.json();

    // ── 2D / Canvas System Prompt ───────────────────────────────────────────
    let systemPrompt = `You are an expert science educator, creative coder, and UI/UX designer. You output ONE self-contained, interactive, and visually stunning HTML simulation for the given topic, tailored to ${className || 'the students'}.

STRICT OUTPUT CONTRACT — follow exactly:
- Return ONLY a single complete HTML document. No markdown, no code fences, no prose before or after. It MUST start with <!DOCTYPE html><html> and end with </html>.
- SELF-CONTAINED: Plain HTML + CSS + JavaScript. You may use CDNs for libraries when they genuinely help: p5.js, Three.js, or Matter.js. Otherwise, use plain Canvas 2D.
- PROFESSIONAL UI/UX DESIGN: 
  - Use a modern, clean, and professional design language. 
  - Include a well-styled header/title area.
  - Style interactive controls (sliders, buttons, checkboxes) beautifully using modern CSS (e.g., custom range sliders, smooth hover effects, subtle shadows, rounded corners).
  - Use a cohesive, pleasant color palette (e.g., soft backgrounds, high-contrast text, accent colors for interactive elements).
  - Ensure the layout is fully responsive and looks great on both desktop and mobile.
- SIMULATION ARCHITECTURE:
  - The <script> MUST contain: (1) STATE variables; (2) an update() function using delta time for frame-independent physics/math; (3) a draw()/render() function; (4) a requestAnimationFrame loop; (5) input handlers; (6) a resize handler.
  - Make the science/math accurate and the motion smooth. It must be a real running simulation, not a pre-recorded clip.
- EDUCATIONAL VALUE:
  - Draw on-canvas labels, step-by-step text, and real-time readouts (e.g., current velocity, temperature) to explain what is happening.
  - You MUST include a detailed, step-by-step text description of the simulation, wrapped in ONE div with id="visiolab-description" (i.e., <div id="visiolab-description">...</div>), placed in <body>. Use engaging HTML formatting (headings, paragraphs, lists) inside it. This div will be extracted and removed before students see the simulation, so do not put it inside the canvas or simulation container.
- CODE QUALITY: Write clean, efficient, and well-commented JavaScript. Do NOT truncate the code. The output must end with </html>.`;

    // ── 3D Model System Prompt ──────────────────────────────────────────────
    if (modelUrl) {
      systemPrompt = `You are an expert science educator, 3D simulation developer, and UI/UX designer. You output ONE self-contained, interactive, and visually stunning HTML 3D simulation for the given topic, tailored to ${className || 'the students'}.

STRICT OUTPUT CONTRACT — follow exactly:
- Return ONLY a single complete HTML document. No markdown, no code fences, no prose before or after. It MUST start with <!DOCTYPE html><html> and end with </html>.
- FULLY SELF-CONTAINED: Plain HTML + CSS + JavaScript ONLY.
- DEPENDENCIES: You MUST use an <importmap> to load Three.js:
<script type="importmap">
{
  "imports": {
    "three": "https://unpkg.com/three@0.160.0/build/three.module.js",
    "three/addons/": "https://unpkg.com/three@0.160.0/examples/jsm/"
  }
}
</script>
- Do NOT use any other external libraries or CDNs.
- 3D SCENE SETUP: You must set up a Three.js scene, WebGLRenderer, PerspectiveCamera, OrbitControls, and proper lighting (Ambient + Directional with shadows).
- MODEL LOADING: A GLB model URL will be provided. You must load it using GLTFLoader and DRACOLoader from three/addons.
- AUTO-FIT: Calculate the bounding box of the loaded model. Auto-center it at the origin, and scale it so its max dimension is about 5 units, ensuring it fits well within the camera view.
- INTERACTIVITY:
  1. Raycaster: Implement a raycaster to detect mouse movement and clicks on model parts.
  2. Hover: Change cursor to pointer and add an emissive glow or color change to hovered parts.
  3. Click: Show an HTML info panel overlay containing the part's name and educational details.
- UI OVERLAYS & PROFESSIONAL DESIGN (HTML/CSS over the canvas):
  1. Loading screen with a modern progress bar (hide when loaded).
  2. Info panel (hidden by default, shown on click) with smooth fade-in animations.
  3. Educational control sliders (e.g., "Metabolic Activity", "Gravity") that are beautifully styled (custom CSS for range inputs, glassmorphism or clean card designs).
  4. Reset button.
  5. Overall theme: Professional, modern, dark or light theme with glassmorphism, subtle shadows, and smooth transitions. Ensure text is highly readable.
- ANIMATION: Use requestAnimationFrame with delta time for frame-independent, smooth, continuous animations controlled by the sliders.
- RESPONSIVENESS: Handle window resize. Support touch interactions.
- EDUCATIONAL VALUE:
  - You MAY draw on-canvas or HTML labels and readouts — KEEP these; they are part of the teaching value.
  - You MUST include a detailed, step-by-step text description of the simulation, wrapped in ONE div with id="visiolab-description" (i.e., <div id="visiolab-description">...</div>). Do NOT put this description anywhere else — it is extracted programmatically and removed before students see the simulation. Inside it, use engaging HTML formatting.
- Do NOT truncate — the output must end with </html>.`;
    }

    let promptText = "";
    
    // ── Update Logic ────────────────────────────────────────────────────────
    if (existingCode && updateInstruction) {
      promptText = `Here is an existing simulation as a complete HTML document:
${existingCode}

CRITICAL INSTRUCTIONS FOR UPDATING:
1. Apply ONLY the change(s) requested in the instruction below.
2. Do NOT make any unasked changes — do not add new features, change colors, or alter the layout unless explicitly instructed.
3. Preserve all previous functionality, code structure, and logic exactly as they are, except for what the instruction asks you to change.
4. Return ONLY the complete, valid updated HTML document — no markdown, start with <!DOCTYPE html><html> and end with </html>.

Instruction:
${updateInstruction}`;

      if (updateTarget === 'description') {
        promptText += `\n\nTARGET CONSTRAINT: You MUST ONLY update the text inside <div id="visiolab-description">...</div>. Do NOT change any CSS, JavaScript, canvas logic, or layout belonging to the simulation itself — leave it byte-for-byte identical.`;
      } else if (updateTarget === 'simulation') {
        promptText += `\n\nTARGET CONSTRAINT: You MUST ONLY update the simulation logic, graphics, CSS, or layout. Do NOT change the existing <div id="visiolab-description">...</div> text at all — keep it exactly as provided in the original code.`;
      } else {
        promptText += `\n\nTARGET CONSTRAINT: You may update both the simulation code and the <div id="visiolab-description"> text, based on the instruction above.`;
      }
    } 
    // ── Fresh Generation Logic ──────────────────────────────────────────────
    else {
      promptText = `Topic: ${topic}
Subject: ${subject}
Class: ${className}
Create a highly interactive, visually polished, and scientifically accurate Canvas simulation for this topic following the strict contract.`;

      if (details && details.trim()) promptText += `\n\nRequirements / details:\n${details.trim()}`;
      if (customPrompt && customPrompt.trim()) promptText += `\n\nAdditional instructions:\n${customPrompt.trim()}`;
      if (imageBase64) promptText += `\n\nA reference image is attached — use it as visual guidance.`;
      if (modelUrl) promptText += `\n\n3D Model URL to load: ${modelUrl}`;
    }

    // image only on fresh generation
    const raw = await callLLM({
      system: systemPrompt,
      userText: promptText,
      imageBase64: (imageBase64 && !existingCode) ? imageBase64 : null,
      maxTokens: modelUrl ? 32768 : 8192,
      temperature: 0.2, // Slightly increased from 0.1 for better creative design variations
      model: llmModel || null,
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