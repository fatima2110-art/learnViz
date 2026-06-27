import { supabase } from '@/lib/supabase';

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

function buildPrompt(topic, previousError, previousSpec, customPrompt) {
  const parts = [];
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
          subject: topic.chapter?.subject?.name ?? null,
          class_level: topic.chapter?.subject?.class_level ?? null,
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

/**
 * Ask Gemini or Groq to generate an animation spec for a topic.
 *
 * @param {string} topicId UUID of the topic
 * @param {object} [opts]
 * @param {string} [opts.provider] "gemini" | "groq"
 * @param {string} [opts.customPrompt] custom instructions
 * @param {object} [opts.previousError] Zod validation error from a failed attempt
 * @param {object} [opts.previousSpec]  the invalid spec from a failed attempt
 * @returns {Promise<{ spec: object, model: string } | { error: string, detail?: string }>}
 */
export async function generateAnimation(topicId, opts = {}) {
  const provider = opts.provider ?? 'gemini';

  if (provider === 'groq') {
    const groqKey = import.meta.env.VITE_GROQ_API_KEY;
    if (!groqKey) {
      return { error: 'missing_groq_key', detail: 'VITE_GROQ_API_KEY is not defined in environment.' };
    }

    let topic = null;
    let topicErr = null;

    if (topicId.startsWith('custom-') || !topicId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
      const tops = JSON.parse(localStorage.getItem('learnvis_custom_topics') || '[]');
      const match = tops.find((t) => t.id === topicId);
      const chaps = JSON.parse(localStorage.getItem('learnvis_custom_chapters') || '[]');
      const subs = JSON.parse(localStorage.getItem('learnvis_custom_subjects') || '[]');
      const matchChap = chaps.find((c) => c.id === match?.chapter_id);
      const matchSub = subs.find((s) => s.id === matchChap?.subject_id);

      topic = {
        id: topicId,
        title: match ? match.title : 'Custom Topic',
        title_ur: '',
        explanation: 'Visual animation demonstrating ' + (match ? match.title : 'this concept'),
        explanation_ur: '',
        chapter: {
          id: matchChap ? matchChap.id : '',
          name: matchChap ? matchChap.title : 'Custom Chapter',
          subject: {
            name: matchSub ? matchSub.name : 'Custom Subject',
            class_level: matchSub ? matchSub.class_level : null
          }
        }
      };
    } else {
      const dbRes = await supabase
        .from('topics')
        .select('id, title, title_ur, explanation, explanation_ur, chapter:chapters(id, subject:subjects(name, class_level))')
        .eq('id', topicId)
        .maybeSingle();
      topic = dbRes.data;
      topicErr = dbRes.error;
    }

    if (topicErr || !topic) {
      return { error: 'topic_lookup_failed', detail: topicErr?.message ?? 'Topic not found.' };
    }

    const promptText = buildPrompt(topic, opts.previousError, opts.previousSpec, opts.customPrompt);

    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'user', content: promptText },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.3,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        return { error: 'groq_completion_failed', detail: errText };
      }

      const jsonRes = await res.json();
      const specText = jsonRes.choices?.[0]?.message?.content;
      if (!specText) {
        return { error: 'empty_response_from_groq' };
      }

      const spec = JSON.parse(specText);
      return { spec, model: 'llama-3.3-70b-versatile (Groq)' };
    } catch (e) {
      return { error: 'groq_fetch_failed', detail: String(e.message) };
    }
  }

  // Gemini (via edge function)
  const body = { topic_id: topicId };
  if (opts.previousError) body.previous_error = opts.previousError;
  if (opts.previousSpec) body.previous_spec = opts.previousSpec;
  if (opts.customPrompt) body.custom_prompt = opts.customPrompt;

  if (topicId.startsWith('custom-') || !topicId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
    const tops = JSON.parse(localStorage.getItem('learnvis_custom_topics') || '[]');
    const match = tops.find((t) => t.id === topicId);
    const chaps = JSON.parse(localStorage.getItem('learnvis_custom_chapters') || '[]');
    const subs = JSON.parse(localStorage.getItem('learnvis_custom_subjects') || '[]');
    const matchChap = chaps.find((c) => c.id === match?.chapter_id);
    const matchSub = subs.find((s) => s.id === matchChap?.subject_id);

    body.topic_content = {
      title: match ? match.title : (topicId || 'Custom Topic'),
      title_ur: '',
      explanation: 'Visual animation demonstrating ' + (match ? match.title : 'this concept'),
      explanation_ur: '',
      subject_name: matchSub ? matchSub.name : 'Custom Subject',
      class_level: matchSub ? matchSub.class_level : null
    };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData?.session?.access_token;
  if (!accessToken) {
    return { error: 'not_signed_in', detail: 'No active Supabase session — sign in as super_admin first.' };
  }

  const { data, error } = await supabase.functions.invoke('generate-animation', {
    body,
    headers: { Authorization: `Bearer ${accessToken}` },
  });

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
    return { error: code, detail, status };
  }

  if (data?.error) {
    return { error: data.error, detail: data.detail };
  }

  if (!data?.spec) {
    return { error: 'no_spec_returned' };
  }

  return { spec: data.spec, model: data.model ?? 'unknown' };
}

export default generateAnimation;
