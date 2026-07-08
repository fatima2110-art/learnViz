import { supabase } from '@/lib/supabase';

// generateSimulation — client wrapper for the generate-simulation edge function.
// Sends the author's spec, returns { model_code, model } or { error, detail }.
// Mirrors the robust error-unwrapping used by engine2's generateAnimation.

export async function generateSimulation(spec, opts = {}) {
  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData?.session?.access_token;
  if (!accessToken) {
    return { error: 'not_signed_in', detail: 'Sign in as super_admin first.' };
  }

  const body = { spec };
  if (opts.previousError) body.previous_error = opts.previousError;
  if (opts.previousCode) body.previous_code = opts.previousCode;

  const { data, error } = await supabase.functions.invoke('generate-simulation', {
    body,
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (error) {
    let code = 'invoke_failed';
    let detail = error.message;
    const ctx = error.context;
    if (ctx) {
      try {
        const cloned = typeof ctx.clone === 'function' ? ctx.clone() : ctx;
        const text = await cloned.text();
        try {
          const b = JSON.parse(text);
          if (b?.error) code = b.error;
          detail = b?.detail ?? b?.error ?? text ?? detail;
        } catch {
          if (text) detail = text;
        }
      } catch {
        /* keep generic */
      }
    }
    return { error: code, detail };
  }

  if (data?.error) return { error: data.error, detail: data.detail };
  if (!data?.model_code) return { error: 'no_code_returned' };
  return { model_code: data.model_code, model: data.model ?? 'unknown' };
}

// ── Local mock generator ────────────────────────────────────────────────────
// Produces a valid, invariant-satisfying model from the spec WITHOUT the LLM.
// Used to exercise the full authoring loop offline (no deployed function / key).
// Emits gas particles in a box: count constant, always in bounds, params clamped,
// getState() returns whitelisted styled primitives.
export function mockGenerateSimulation(spec) {
  const params = Array.isArray(spec?.params) ? spec.params : [];
  // Pick a "speed-like" param to drive motion, else default temperature.
  const speedParam = params.find((p) => /temp|speed|energy|heat/i.test(p.name)) || params[0];
  const paramEntries = (params.length ? params : [{ name: 'temperature', min: 1, max: 10, step: 1, default: 5, label: 'Temperature' }])
    .map((p) => {
      const key = String(p.name || 'param').replace(/[^a-zA-Z0-9_]/g, '_');
      return `      ${JSON.stringify(key)}: { value: ${Number(p.default ?? p.min ?? 1)}, min: ${Number(p.min ?? 0)}, max: ${Number(p.max ?? 10)}, step: ${Number(p.step ?? 1)}, label: ${JSON.stringify(p.label || p.name || key)} }`;
    })
    .join(',\n');
  const speedKey = speedParam ? String(speedParam.name).replace(/[^a-zA-Z0-9_]/g, '_') : 'temperature';
  const speedMid = speedParam ? Number(speedParam.default ?? ((Number(speedParam.min ?? 1) + Number(speedParam.max ?? 10)) / 2)) : 5;

  const code = `class Model {
  constructor(config = {}) {
    this.w = 600; this.h = 400; this.n = 100; this.base = 60;
    this.params = {
${paramEntries}
    };
    this.x = new Float64Array(this.n); this.y = new Float64Array(this.n);
    this.vx = new Float64Array(this.n); this.vy = new Float64Array(this.n);
    this.reset();
  }
  setParam(k, v) { const p = this.params[k]; if (p) p.value = Math.min(p.max, Math.max(p.min, v)); }
  reset() {
    for (let i = 0; i < this.n; i++) {
      this.x[i] = 6 + Math.random() * (this.w - 12);
      this.y[i] = 6 + Math.random() * (this.h - 12);
      const a = Math.random() * Math.PI * 2;
      this.vx[i] = Math.cos(a); this.vy[i] = Math.sin(a);
    }
  }
  step(dt) {
    if (dt > 0.05) dt = 0.05;
    const sp = (this.params[${JSON.stringify(speedKey)}] ? this.params[${JSON.stringify(speedKey)}].value : ${speedMid});
    const d = this.base * (sp / ${speedMid || 5}) * dt;
    for (let i = 0; i < this.n; i++) {
      let px = this.x[i] + this.vx[i] * d, py = this.y[i] + this.vy[i] * d;
      if (px < 0) { px = -px; this.vx[i] = -this.vx[i]; } else if (px > this.w) { px = 2*this.w - px; this.vx[i] = -this.vx[i]; }
      if (py < 0) { py = -py; this.vy[i] = -this.vy[i]; } else if (py > this.h) { py = 2*this.h - py; this.vy[i] = -this.vy[i]; }
      this.x[i] = Math.min(this.w, Math.max(0, px));
      this.y[i] = Math.min(this.h, Math.max(0, py));
    }
  }
  getReadouts() {
    let moving = 0;
    for (let i = 0; i < this.n; i++) if (Math.abs(this.vx[i]) + Math.abs(this.vy[i]) > 0) moving++;
    return [{ key: 'count', label: 'Particles', value: String(this.n) }];
  }
  getState() {
    const shapes = [
      { type: 'rect', x: 0, y: 0, w: this.w, h: this.h, style: { stroke: '#EBE8E2', strokeWidth: 2 } },
    ];
    for (let i = 0; i < this.n; i++) {
      shapes.push({ type: 'circle', x: this.x[i], y: this.y[i], r: 4,
        style: { fill: '#3B5BDB', glow: { color: '#3B5BDB', blur: 5 } } });
    }
    return { width: this.w, height: this.h, shapes };
  }
}`;
  return { model_code: code, model: 'mock' };
}

export default generateSimulation;
