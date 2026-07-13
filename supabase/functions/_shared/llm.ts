export interface LLMOptions {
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

export function stripCodeFences(s: string): string {
  let out = (s || '').trim();
  out = out.replace(/^```(?:html)?\s*/i, '');
  out = out.replace(/\s*```$/i, '');
  return out.trim();
}

export async function callLLM(opts: LLMOptions): Promise<string> {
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
