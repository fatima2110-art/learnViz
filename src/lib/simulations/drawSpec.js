// drawSpec — the single source of truth for the DECLARATIVE draw vocabulary
// that every simulation's getState() must speak.
//
// Why this exists: generated simulations must be able to carry their own visual
// look WITHOUT anyone ever generating drawing *code*. So getState() returns
// plain-data draw primitives, and the ONE trusted GenericSimulationRenderer
// interprets a fixed whitelist of primitive types + style/effect keys. The AI
// writes physics only; the "look" is data validated against this whitelist.
//
// Everything here is consumed by:
//   • validateModelCode.js        — static-code gate (references the vocab)
//   • runInvariantChecks.js       — runs getState() N times, enforces this
//   • GenericSimulationRenderer   — draws it, re-guarding every frame
//   • generate-simulation prompt  — tells the LLM exactly what it MAY emit
//
// Bump DRAW_SPEC_VERSION when extending the vocabulary so stored sims that
// target an older version keep working (renderer can branch on it later).

export const DRAW_SPEC_VERSION = 1;

// ── Primitive geometry contract ─────────────────────────────────────────────
// Each primitive type lists its REQUIRED numeric geometry fields (all must be
// finite numbers) and any extra shape it needs. `style` is always optional and
// validated separately against STYLE_KEYS.
export const PRIMITIVE_TYPES = {
  circle: { required: ['x', 'y', 'r'] },
  line: { required: ['x1', 'y1', 'x2', 'y2'] },
  rect: { required: ['x', 'y', 'w', 'h'] },
  // polyline (open) and polygon (closed, fillable) both carry a flat points[]
  // of alternating x,y numbers: [x0,y0, x1,y1, ...]. Validated by pointsFlat.
  polyline: { required: [], pointsFlat: true },
  polygon: { required: [], pointsFlat: true },
  arrow: { required: ['x1', 'y1', 'x2', 'y2'] },
  text: { required: ['x', 'y'], textField: true },
};

// ── Style / effect whitelist ────────────────────────────────────────────────
// Every key here is PLAIN DATA. No functions, no expressions, no code strings.
// `check(value)` returns true iff the value is a well-formed instance.
const isFiniteNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isColor = (v) => typeof v === 'string' && v.length > 0 && v.length <= 64;
const isNumArray = (v) =>
  Array.isArray(v) && v.length <= 16 && v.every(isFiniteNum);

const isGradient = (v) => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  if (v.type !== 'linear' && v.type !== 'radial') return false;
  if (!Array.isArray(v.stops) || v.stops.length < 1 || v.stops.length > 12) return false;
  for (const s of v.stops) {
    if (!s || typeof s !== 'object') return false;
    if (!isFiniteNum(s.offset) || s.offset < 0 || s.offset > 1) return false;
    if (!isColor(s.color)) return false;
  }
  // Coordinates: linear needs x1,y1,x2,y2; radial needs x1,y1,r1,x2,y2,r2.
  const coords = v.type === 'linear'
    ? ['x1', 'y1', 'x2', 'y2']
    : ['x1', 'y1', 'r1', 'x2', 'y2', 'r2'];
  return coords.every((c) => isFiniteNum(v[c]));
};

const isShadow = (v) => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  if (!isColor(v.color)) return false;
  if (!isFiniteNum(v.blur)) return false;
  // offsets optional; if present must be finite numbers.
  if (v.offsetX !== undefined && !isFiniteNum(v.offsetX)) return false;
  if (v.offsetY !== undefined && !isFiniteNum(v.offsetY)) return false;
  return true;
};

export const STYLE_KEYS = {
  fill: isColor,
  stroke: isColor,
  strokeWidth: isFiniteNum,
  opacity: (v) => isFiniteNum(v) && v >= 0 && v <= 1,
  lineDash: isNumArray,
  lineCap: (v) => v === 'butt' || v === 'round' || v === 'square',
  lineJoin: (v) => v === 'miter' || v === 'round' || v === 'bevel',
  gradient: isGradient,
  // `glow` and `shadow` are the same shape; both map to canvas shadow* props.
  glow: isShadow,
  shadow: isShadow,
  // text-only cosmetic keys (ignored on non-text primitives)
  font: (v) => typeof v === 'string' && v.length <= 64,
  textAlign: (v) => ['left', 'right', 'center', 'start', 'end'].includes(v),
};

// ── Runtime validator: enforce a getState() payload against the whitelist ────
// Returns { ok, errors[] }. Used as the approval gate (invariant runner) and as
// a defensive guard in the renderer. Never throws; on any malformed structure
// it reports a clear error rather than silently drawing nothing.
export function validateDrawState(state) {
  const errors = [];

  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    return { ok: false, errors: ['getState() must return an object'] };
  }
  if (!isFiniteNum(state.width) || !isFiniteNum(state.height) ||
      state.width <= 0 || state.height <= 0) {
    errors.push('getState() must include positive finite `width` and `height`');
  }
  if (!Array.isArray(state.shapes)) {
    errors.push('getState() must include a `shapes` array');
    return { ok: false, errors };
  }
  if (state.shapes.length > 20000) {
    errors.push(`too many shapes (${state.shapes.length} > 20000)`);
  }

  const limit = Math.min(state.shapes.length, 20000);
  for (let i = 0; i < limit; i++) {
    const s = state.shapes[i];
    if (!s || typeof s !== 'object' || Array.isArray(s)) {
      errors.push(`shape[${i}] is not an object`);
      continue;
    }
    const spec = PRIMITIVE_TYPES[s.type];
    if (!spec) {
      errors.push(`shape[${i}] unknown primitive type "${s.type}"`);
      continue;
    }
    for (const f of spec.required) {
      if (!isFiniteNum(s[f])) {
        errors.push(`shape[${i}] (${s.type}) missing/invalid numeric field "${f}"`);
      }
    }
    if (spec.pointsFlat) {
      if (!isNumArrayPoints(s.points)) {
        errors.push(`shape[${i}] (${s.type}) needs a flat numeric points[] (even length ≥ 4)`);
      }
    }
    if (spec.textField && (typeof s.text !== 'string' || s.text.length > 512)) {
      errors.push(`shape[${i}] (text) needs a string "text" ≤ 512 chars`);
    }
    if (s.style !== undefined) validateStyle(s.style, i, errors);

    if (errors.length > 200) { // stop runaway error lists on badly-broken output
      errors.push('… further errors truncated');
      break;
    }
  }

  return { ok: errors.length === 0, errors };
}

// points[] for polyline/polygon: flat [x,y,x,y,...], even length, ≥ 2 points,
// capped so a runaway model can't allocate unboundedly.
function isNumArrayPoints(v) {
  if (!Array.isArray(v)) return false;
  if (v.length < 4 || v.length % 2 !== 0 || v.length > 40000) return false;
  for (let i = 0; i < v.length; i++) {
    if (!isFiniteNum(v[i])) return false;
  }
  return true;
}

function validateStyle(style, i, errors) {
  if (!style || typeof style !== 'object' || Array.isArray(style)) {
    errors.push(`shape[${i}] style must be an object`);
    return;
  }
  for (const key of Object.keys(style)) {
    const check = STYLE_KEYS[key];
    if (!check) {
      errors.push(`shape[${i}] unknown style key "${key}"`);
      continue;
    }
    if (!check(style[key])) {
      errors.push(`shape[${i}] style.${key} has an invalid value`);
    }
  }
}

// Convenience string lists for building the LLM prompt and validator messages.
export const PRIMITIVE_TYPE_NAMES = Object.keys(PRIMITIVE_TYPES);
export const STYLE_KEY_NAMES = Object.keys(STYLE_KEYS);
