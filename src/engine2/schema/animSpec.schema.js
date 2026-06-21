// ============================================================================
// engine2 / schema / animSpec.schema.js
// ----------------------------------------------------------------------------
// The ONE universal animation format for the new (engine2) JSON-driven engine.
// This is fully additive — it does NOT touch the old src/schemas/animationSchema.js
// or any old-engine code.
//
// Shape:
//   {
//     version: "2.0",
//     meta:    { topicId?, title?:{en,ur} },
//     canvas:  { width, height, bg? },
//     elements: [ <primitive> ],          // the visual objects
//     steps:    [ { narration:{en,ur}, durationMs, ops:[ <op> ] } ]  // timeline
//   }
//
// PRIMITIVE elements only (basic version): circle, ellipse, rect, line, arrow, text.
// Animation ops: fadeIn, fadeOut, highlight, move, scale, and a camera "zoom".
//
// Runtime visibility convention (see renderer): an element's `opacity` is its
// INITIAL opacity and defaults to 0 (hidden). Reveal elements with a `fadeIn`
// op; set opacity:1 on an element to have it visible from the very first frame.
// ============================================================================

import { z } from 'zod';

// ── Reusable bits ───────────────────────────────────────────────────────────

const Bilingual = z.object({
  en: z.string().min(1, 'English text required'),
  ur: z.string().min(1, 'Urdu text required'),
});

// Colors are passed straight through to SVG, so accept any CSS color string
// (hex, rgb(), named). Kept permissive on purpose — the LLM generator may emit
// any of these.
const Color = z.string().min(1);

// Fields shared by every primitive element.
const commonProps = {
  id: z.string().min(1, 'element id required'),
  fill: Color.optional(),
  stroke: Color.optional(),
  strokeWidth: z.number().nonnegative().optional(),
  opacity: z.number().min(0).max(1).optional(), // INITIAL opacity (default 0)
};

// ── Primitive elements ──────────────────────────────────────────────────────

const CircleEl = z.object({
  ...commonProps,
  type: z.literal('circle'),
  cx: z.number(),
  cy: z.number(),
  r: z.number().positive(),
});

const EllipseEl = z.object({
  ...commonProps,
  type: z.literal('ellipse'),
  cx: z.number(),
  cy: z.number(),
  rx: z.number().positive(),
  ry: z.number().positive(),
});

const RectEl = z.object({
  ...commonProps,
  type: z.literal('rect'),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  rx: z.number().nonnegative().optional(), // corner radius
});

const LineEl = z.object({
  ...commonProps,
  type: z.literal('line'),
  x1: z.number(),
  y1: z.number(),
  x2: z.number(),
  y2: z.number(),
});

const ArrowEl = z.object({
  ...commonProps,
  type: z.literal('arrow'),
  x1: z.number(),
  y1: z.number(),
  x2: z.number(),
  y2: z.number(),
});

const TextEl = z.object({
  ...commonProps,
  type: z.literal('text'),
  x: z.number(),
  y: z.number(),
  // Either a plain string, or bilingual {en,ur} resolved at render time.
  text: z.union([z.string().min(1), Bilingual]),
  fontSize: z.number().positive().optional(),
  fontWeight: z.union([z.number(), z.string()]).optional(),
  textAnchor: z.enum(['start', 'middle', 'end']).optional(),
});

const Element = z.discriminatedUnion('type', [
  CircleEl,
  EllipseEl,
  RectEl,
  LineEl,
  ArrowEl,
  TextEl,
]);

// ── Animation ops ───────────────────────────────────────────────────────────

const FadeInOp = z.object({
  op: z.literal('fadeIn'),
  target: z.string().min(1),
});

const FadeOutOp = z.object({
  op: z.literal('fadeOut'),
  target: z.string().min(1),
});

const HighlightOp = z.object({
  op: z.literal('highlight'),
  target: z.string().min(1),
  color: Color.optional(), // glow color; renderer has a sensible default
});

// move = translate the target by (dx, dy) from its declared position.
// Values are absolute translate offsets (not cumulative across steps).
const MoveOp = z.object({
  op: z.literal('move'),
  target: z.string().min(1),
  dx: z.number(),
  dy: z.number(),
});

// scale = scale the target about its own center.
const ScaleOp = z.object({
  op: z.literal('scale'),
  target: z.string().min(1),
  to: z.number().positive(),
});

// zoom = camera move: re-frame the whole stage around (cx, cy) at `scale`.
const ZoomOp = z.object({
  op: z.literal('zoom'),
  cx: z.number(),
  cy: z.number(),
  scale: z.number().positive(),
});

const Op = z.discriminatedUnion('op', [
  FadeInOp,
  FadeOutOp,
  HighlightOp,
  MoveOp,
  ScaleOp,
  ZoomOp,
]);

// ── Step (one slice of the timeline) ────────────────────────────────────────

const Step = z.object({
  narration: Bilingual,
  durationMs: z.number().int().positive().max(20000).default(2500),
  ops: z.array(Op).default([]),
});

// ── Canvas ──────────────────────────────────────────────────────────────────

const Canvas = z
  .object({
    width: z.number().positive().default(800),
    height: z.number().positive().default(450),
    bg: Color.optional(),
  })
  .default({ width: 800, height: 450 });

// ── Root spec ───────────────────────────────────────────────────────────────

export const AnimSpec = z.object({
  version: z.literal('2.0').default('2.0'),
  meta: z
    .object({
      topicId: z.string().optional(),
      title: Bilingual.optional(),
    })
    .optional(),
  canvas: Canvas,
  elements: z.array(Element).min(1, 'At least one element required'),
  steps: z.array(Step).min(1, 'At least one step required').max(20),
});

/**
 * Validate an unknown value against the engine2 animation spec.
 * @param {unknown} json
 * @returns {{ valid: true, data: object } | { valid: false, errors: object }}
 */
export function validateAnimSpec(json) {
  const result = AnimSpec.safeParse(json);
  if (!result.success) {
    return { valid: false, errors: result.error.flatten() };
  }
  return { valid: true, data: result.data };
}

export default AnimSpec;
