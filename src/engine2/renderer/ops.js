// ============================================================================
// engine2 / renderer / ops.js
// ----------------------------------------------------------------------------
// Pure timeline math for the engine2 renderer. Given a validated spec and a
// step index, fold every op from step 0..stepIndex into a "frame": the concrete
// visual state of every element plus the camera. The renderer feeds this frame
// straight into Framer Motion `animate` targets.
//
// No React, no side effects — just data in, data out.
// ============================================================================

const DEFAULT_HIGHLIGHT_COLOR = '#3B5BDB'; // accent

/** Starting state for a single element (before any step runs). */
export function initialElementState(el) {
  return {
    opacity: el.opacity ?? 0, // hidden by default; reveal via fadeIn
    dx: 0,
    dy: 0,
    scale: 1,
    highlight: false,
    highlightColor: DEFAULT_HIGHLIGHT_COLOR,
  };
}

/** Starting camera state — whole canvas in view, centered. */
export function initialCamera(canvas) {
  return {
    cx: canvas.width / 2,
    cy: canvas.height / 2,
    scale: 1,
  };
}

function applyOp(states, camera, op) {
  switch (op.op) {
    case 'fadeIn':
      if (states[op.target]) states[op.target].opacity = 1;
      break;
    case 'fadeOut':
      if (states[op.target]) states[op.target].opacity = 0;
      break;
    case 'highlight':
      if (states[op.target]) {
        states[op.target].highlight = true;
        if (op.color) states[op.target].highlightColor = op.color;
      }
      break;
    case 'move':
      if (states[op.target]) {
        states[op.target].dx = op.dx;
        states[op.target].dy = op.dy;
      }
      break;
    case 'scale':
      if (states[op.target]) states[op.target].scale = op.to;
      break;
    case 'zoom':
      camera.cx = op.cx;
      camera.cy = op.cy;
      camera.scale = op.scale;
      break;
    default:
      // Unknown op — ignore. Schema validation should prevent this.
      break;
  }
}

/**
 * Compute the full frame at a given step (inclusive).
 * @param {object} spec      validated AnimSpec
 * @param {number} stepIndex 0-based; ops from steps[0..stepIndex] are applied
 * @returns {{ elements: Record<string, object>, camera: object }}
 */
export function computeFrame(spec, stepIndex) {
  const states = {};
  for (const el of spec.elements) states[el.id] = initialElementState(el);

  const camera = initialCamera(spec.canvas);

  const last = Math.min(stepIndex, spec.steps.length - 1);
  for (let i = 0; i <= last; i++) {
    for (const op of spec.steps[i].ops ?? []) {
      applyOp(states, camera, op);
    }
  }

  return { elements: states, camera };
}
