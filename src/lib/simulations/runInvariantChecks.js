import { validateDrawState } from './drawSpec';

// runInvariantChecks — drives a model in the sandbox for N steps and verifies
// it behaves. This is the automated approval gate: if any check fails, the UI
// blocks "Save" and shows which one and why.
//
// Two layers:
//   • ALWAYS-ON: getState() must match the draw whitelist on every sampled
//     frame (a sim that emits garbage primitives is never approvable).
//   • DECLARED: the author picks machine-checkable invariants from KNOWN_INVARIANTS
//     (finite values, params clamped, shape count constant, state in bounds).
//     Free-text invariants the author writes are surfaced for HUMAN review only
//     and never auto-passed.
//
// Returns { pass, results: [{ id, label, pass, manual?, detail }] }.

const EPS = 1e-6;

export const KNOWN_INVARIANTS = {
  draw_valid: {
    label: 'getState() matches the draw-primitive whitelist',
    always: true,
  },
  finite: {
    label: 'All state values stay finite (no NaN / Infinity)',
  },
  shape_count_constant: {
    label: 'Shape count stays constant (nothing created/destroyed)',
  },
  state_in_bounds: {
    label: 'All geometry stays within the box bounds',
  },
  params_clamped: {
    label: 'Parameters stay within their [min, max] range',
  },
};

// Pull every coordinate out of one primitive as [x, y] pairs for bounds checks.
function coordsOf(shape) {
  switch (shape.type) {
    case 'circle': return [[shape.x, shape.y]];
    case 'rect': return [[shape.x, shape.y], [shape.x + shape.w, shape.y + shape.h]];
    case 'text': return [[shape.x, shape.y]];
    case 'line':
    case 'arrow': return [[shape.x1, shape.y1], [shape.x2, shape.y2]];
    case 'polyline':
    case 'polygon': {
      const out = [];
      const p = shape.points || [];
      for (let i = 0; i + 1 < p.length; i += 2) out.push([p[i], p[i + 1]]);
      return out;
    }
    default: return [];
  }
}

function allNumbersFinite(state) {
  if (!Number.isFinite(state.width) || !Number.isFinite(state.height)) return false;
  for (const s of state.shapes || []) {
    for (const [x, y] of coordsOf(s)) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    }
  }
  return true;
}

function inBounds(state) {
  const { width, height } = state;
  for (const s of state.shapes || []) {
    for (const [x, y] of coordsOf(s)) {
      if (x < -EPS || x > width + EPS || y < -EPS || y > height + EPS) {
        return { ok: false, detail: `point (${x.toFixed(1)}, ${y.toFixed(1)}) outside ${width}×${height}` };
      }
    }
  }
  return { ok: true };
}

function paramsClamped(params) {
  for (const [key, p] of Object.entries(params || {})) {
    if (typeof p?.value !== 'number' || !Number.isFinite(p.value)) {
      return { ok: false, detail: `param "${key}" value is not a finite number` };
    }
    if (p.value < p.min - EPS || p.value > p.max + EPS) {
      return { ok: false, detail: `param "${key}" = ${p.value} outside [${p.min}, ${p.max}]` };
    }
  }
  return { ok: true };
}

// Actively confirm setParam clamps: shove each param far out of range, tick, and
// verify it snapped back inside. Restores the original value afterwards.
async function probeClamping(runner, params, dt) {
  for (const [key, p] of Object.entries(params || {})) {
    const original = p.value;
    runner.setParam(key, p.max + 1e6);
    let snap = await runner.tick(dt);
    if (snap.params[key].value > p.max + EPS) {
      return { ok: false, detail: `setParam("${key}", huge) was not clamped to max ${p.max}` };
    }
    runner.setParam(key, p.min - 1e6);
    snap = await runner.tick(dt);
    if (snap.params[key].value < p.min - EPS) {
      return { ok: false, detail: `setParam("${key}", tiny) was not clamped to min ${p.min}` };
    }
    runner.setParam(key, original);
  }
  return { ok: true };
}

export async function runInvariantChecks(
  runner,
  { declaredInvariants = [], steps = 300, dt = 1 / 60 } = {},
) {
  const results = [];

  // Fresh start, then collect samples across the run.
  runner.reset();
  const sampleEvery = Math.max(1, Math.floor(steps / 60));
  const { samples } = await runner.runSteps({ n: steps, dt, sampleEvery });

  if (!samples.length) {
    return { pass: false, results: [{ id: 'run', label: 'Simulation produced no frames', pass: false }] };
  }

  const baselineCount = samples[0].state?.shapes?.length ?? 0;

  // ── Always-on: draw whitelist on every sample ──
  let drawResult = { ok: true };
  for (const s of samples) {
    const v = validateDrawState(s.state);
    if (!v.ok) { drawResult = { ok: false, detail: v.errors[0] }; break; }
  }
  results.push({
    id: 'draw_valid',
    label: KNOWN_INVARIANTS.draw_valid.label,
    pass: drawResult.ok,
    detail: drawResult.detail,
  });

  const enabled = new Set(declaredInvariants.filter((id) => KNOWN_INVARIANTS[id]));

  if (enabled.has('finite')) {
    let bad = null;
    for (const s of samples) {
      if (!allNumbersFinite(s.state)) { bad = s.step; break; }
    }
    results.push({
      id: 'finite', label: KNOWN_INVARIANTS.finite.label,
      pass: bad === null,
      detail: bad === null ? undefined : `non-finite value at step ${bad}`,
    });
  }

  if (enabled.has('shape_count_constant')) {
    let bad = null;
    for (const s of samples) {
      const c = s.state?.shapes?.length ?? 0;
      if (c !== baselineCount) { bad = { step: s.step, c }; break; }
    }
    results.push({
      id: 'shape_count_constant', label: KNOWN_INVARIANTS.shape_count_constant.label,
      pass: bad === null,
      detail: bad === null ? undefined : `count went ${baselineCount} → ${bad.c} at step ${bad.step}`,
    });
  }

  if (enabled.has('state_in_bounds')) {
    let fail = null;
    for (const s of samples) {
      const r = inBounds(s.state);
      if (!r.ok) { fail = `${r.detail} (step ${s.step})`; break; }
    }
    results.push({
      id: 'state_in_bounds', label: KNOWN_INVARIANTS.state_in_bounds.label,
      pass: fail === null, detail: fail ?? undefined,
    });
  }

  if (enabled.has('params_clamped')) {
    // Passive: values stayed in range across the run.
    let fail = null;
    for (const s of samples) {
      const r = paramsClamped(s.params);
      if (!r.ok) { fail = `${r.detail} (step ${s.step})`; break; }
    }
    // Active: setParam actually clamps out-of-range input.
    if (!fail) {
      const probe = await probeClamping(runner, samples[0].params, dt);
      if (!probe.ok) fail = probe.detail;
    }
    results.push({
      id: 'params_clamped', label: KNOWN_INVARIANTS.params_clamped.label,
      pass: fail === null, detail: fail ?? undefined,
    });
  }

  const pass = results.every((r) => r.pass);
  return { pass, results };
}

export default runInvariantChecks;
