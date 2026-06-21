// ============================================================================
// engine2 / renderer / AnimStage.jsx
// ----------------------------------------------------------------------------
// Renders one frame of an engine2 spec as an SVG scene using Framer Motion.
// Primitive elements only: circle, ellipse, rect, line, arrow, text.
//
// The camera (zoom) is a single outer <motion.g>; each element animates its own
// opacity / translate / scale toward the frame's target state. Initial state is
// taken from initialElementState() so the very first step can fade things in.
// ============================================================================

import { motion } from 'framer-motion';
import { initialElementState } from './ops';

// transform-box:fill-box + transform-origin:center makes per-element scale rotate
// about the element's own center inside SVG.
const selfCenter = { transformBox: 'fill-box', transformOrigin: 'center' };

function resolveText(text, language) {
  if (typeof text === 'string') return text;
  return text?.[language] ?? text?.en ?? '';
}

function ElementNode({ el, state, transitionSec, language }) {
  const init = initialElementState(el);
  const transition = { duration: transitionSec, ease: 'easeInOut' };

  const animate = {
    opacity: state.opacity,
    x: state.dx,
    y: state.dy,
    scale: state.scale,
  };
  const initial = { opacity: init.opacity, x: 0, y: 0, scale: 1 };

  const filter = state.highlight
    ? `drop-shadow(0 0 6px ${state.highlightColor})`
    : 'none';

  const stroke = el.stroke;
  const strokeWidth = el.strokeWidth ?? (el.stroke ? 2 : 0);
  const fill = el.fill ?? 'none';

  const commonStyle = { ...selfCenter, filter };

  switch (el.type) {
    case 'circle':
      return (
        <motion.circle
          cx={el.cx}
          cy={el.cy}
          r={el.r}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          style={commonStyle}
          initial={initial}
          animate={animate}
          transition={transition}
        />
      );
    case 'ellipse':
      return (
        <motion.ellipse
          cx={el.cx}
          cy={el.cy}
          rx={el.rx}
          ry={el.ry}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          style={commonStyle}
          initial={initial}
          animate={animate}
          transition={transition}
        />
      );
    case 'rect':
      return (
        <motion.rect
          x={el.x}
          y={el.y}
          width={el.width}
          height={el.height}
          rx={el.rx ?? 0}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          style={commonStyle}
          initial={initial}
          animate={animate}
          transition={transition}
        />
      );
    case 'line':
      return (
        <motion.line
          x1={el.x1}
          y1={el.y1}
          x2={el.x2}
          y2={el.y2}
          stroke={el.stroke ?? '#1A1A1F'}
          strokeWidth={el.strokeWidth ?? 2}
          strokeLinecap="round"
          style={commonStyle}
          initial={initial}
          animate={animate}
          transition={transition}
        />
      );
    case 'arrow':
      return (
        <motion.line
          x1={el.x1}
          y1={el.y1}
          x2={el.x2}
          y2={el.y2}
          stroke={el.stroke ?? '#1A1A1F'}
          strokeWidth={el.strokeWidth ?? 2}
          strokeLinecap="round"
          markerEnd="url(#engine2-arrowhead)"
          style={commonStyle}
          initial={initial}
          animate={animate}
          transition={transition}
        />
      );
    case 'text':
      return (
        <motion.text
          x={el.x}
          y={el.y}
          fill={el.fill ?? '#1A1A1F'}
          fontSize={el.fontSize ?? 16}
          fontWeight={el.fontWeight ?? 600}
          textAnchor={el.textAnchor ?? 'middle'}
          dominantBaseline="middle"
          className={language === 'ur' ? 'font-urdu' : 'font-display'}
          style={commonStyle}
          initial={initial}
          animate={animate}
          transition={transition}
        >
          {resolveText(el.text, language)}
        </motion.text>
      );
    default:
      return null;
  }
}

// Premium stage chrome — layered soft background (white → faint lavender +
// centred spotlight + barely-there dot grid), rounded frame, refined shadow.
// Purely visual: does not affect the SVG viewBox or any element coordinates.
const STAGE_STYLE = {
  display: 'block',
  width: '100%',
  borderRadius: 18,
  border: '1px solid rgba(123, 94, 167, 0.12)',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04), 0 10px 28px rgba(123, 94, 167, 0.08)',
  backgroundColor: '#f4f1fb',
  backgroundImage: [
    // faint dot-grid texture (top layer)
    'radial-gradient(rgba(123, 94, 167, 0.07) 1px, transparent 1.5px)',
    // soft central spotlight so the scene pops
    'radial-gradient(ellipse 65% 55% at 50% 42%, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0) 60%)',
    // base vertical gradient white → lavender
    'linear-gradient(180deg, #ffffff 0%, #f4f1fb 100%)',
  ].join(', '),
  backgroundSize: '22px 22px, 100% 100%, 100% 100%',
  backgroundRepeat: 'repeat, no-repeat, no-repeat',
  backgroundPosition: '0 0, center, center',
};

// Subtle float depth for the rendered elements. Applied to the group only —
// adds a shadow without moving or resizing anything.
const ELEMENTS_GROUP_STYLE = {
  transformOrigin: '0px 0px',
  filter: 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.12))',
};

export function AnimStage({ spec, frame, transitionSec = 0.6, language = 'en' }) {
  const { width, height } = spec.canvas;
  const cam = frame.camera;

  // Re-frame so (cam.cx, cam.cy) lands at canvas center at the given scale.
  // With transform-origin 0 0: screen = translate(camX,camY) · scale(s).
  const camX = width / 2 - cam.scale * cam.cx;
  const camY = height / 2 - cam.scale * cam.cy;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      role="img"
      style={STAGE_STYLE}
    >
      <defs>
        <marker
          id="engine2-arrowhead"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#1A1A1F" />
        </marker>
      </defs>

      <motion.g
        style={ELEMENTS_GROUP_STYLE}
        initial={{ x: 0, y: 0, scale: 1 }}
        animate={{ x: camX, y: camY, scale: cam.scale }}
        transition={{ duration: transitionSec, ease: 'easeInOut' }}
      >
        {spec.elements.map((el) => (
          <ElementNode
            key={el.id}
            el={el}
            state={frame.elements[el.id]}
            transitionSec={transitionSec}
            language={language}
          />
        ))}
      </motion.g>
    </svg>
  );
}

export default AnimStage;
