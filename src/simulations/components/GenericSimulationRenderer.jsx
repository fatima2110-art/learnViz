import { useCallback, useEffect, useRef, useState } from 'react';
import { useAnimationFrame } from '@/hooks/useAnimationFrame';
import { SimulationCanvas } from './SimulationCanvas';
import { SimulationControls } from './SimulationControls';
import { PRIMITIVE_TYPES, STYLE_KEYS } from '@/lib/simulations/drawSpec';

// GenericSimulationRenderer — the ONE trusted interpreter of the declarative
// draw vocabulary. It drives a SandboxedModelRunner (worker) and paints its
// getState() primitives onto the shared SimulationCanvas, applying only
// whitelisted style/effect keys. No per-sim renderer code, no generated drawing
// code — the AI supplies physics + declarative style data; this file draws it.
//
// Props:
//   runner          — an initialized SandboxedModelRunner
//   initialSnapshot — { state, readouts, params } from the first tick, to seed UI
//   aspect          — canvas width/height ratio (default 1.5)
//   onError         — called if a worker tick throws

const READOUT_INTERVAL = 0.2; // sync readouts to React at ~5 Hz

// ── Style application (whitelist-driven; unknown keys are ignored) ───────────
function makeGradient(ctx, g) {
  let grad;
  if (g.type === 'linear') {
    grad = ctx.createLinearGradient(g.x1, g.y1, g.x2, g.y2);
  } else {
    grad = ctx.createRadialGradient(g.x1, g.y1, g.r1, g.x2, g.y2, g.r2);
  }
  for (const s of g.stops) grad.addColorStop(Math.max(0, Math.min(1, s.offset)), s.color);
  return grad;
}

function applyStyle(ctx, style) {
  // Reset the cosmetic state we might touch, so styles never leak between shapes.
  ctx.globalAlpha = 1;
  ctx.setLineDash([]);
  ctx.lineWidth = 1;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
  ctx.shadowColor = 'rgba(0,0,0,0)';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#3B5BDB';
  ctx.strokeStyle = '#3B5BDB';

  if (!style) return;
  // Only touch keys that are in the whitelist AND present.
  if ('opacity' in style && STYLE_KEYS.opacity(style.opacity)) ctx.globalAlpha = style.opacity;
  if ('strokeWidth' in style && STYLE_KEYS.strokeWidth(style.strokeWidth)) ctx.lineWidth = style.strokeWidth;
  if ('lineDash' in style && STYLE_KEYS.lineDash(style.lineDash)) ctx.setLineDash(style.lineDash);
  if ('lineCap' in style && STYLE_KEYS.lineCap(style.lineCap)) ctx.lineCap = style.lineCap;
  if ('lineJoin' in style && STYLE_KEYS.lineJoin(style.lineJoin)) ctx.lineJoin = style.lineJoin;
  if ('stroke' in style && STYLE_KEYS.stroke(style.stroke)) ctx.strokeStyle = style.stroke;
  if ('fill' in style && STYLE_KEYS.fill(style.fill)) ctx.fillStyle = style.fill;
  if ('gradient' in style && STYLE_KEYS.gradient(style.gradient)) {
    const g = makeGradient(ctx, style.gradient);
    ctx.fillStyle = g;
    ctx.strokeStyle = g;
  }
  const fx = style.glow || style.shadow;
  if (fx && (STYLE_KEYS.glow(fx))) {
    ctx.shadowColor = fx.color;
    ctx.shadowBlur = fx.blur;
    ctx.shadowOffsetX = fx.offsetX || 0;
    ctx.shadowOffsetY = fx.offsetY || 0;
  }
  if ('font' in style && STYLE_KEYS.font(style.font)) ctx.font = style.font;
  if ('textAlign' in style && STYLE_KEYS.textAlign(style.textAlign)) ctx.textAlign = style.textAlign;
}

// Whether a style opts into a stroke (so we know to stroke lines/paths).
const wantsStroke = (style) => !!style && ('stroke' in style || 'strokeWidth' in style || 'lineDash' in style);
const wantsFill = (style) => !style || 'fill' in style || 'gradient' in style;

function drawShape(ctx, shape, sx, sy) {
  const st = shape.style;
  applyStyle(ctx, st);

  switch (shape.type) {
    case 'circle': {
      ctx.beginPath();
      ctx.arc(shape.x * sx, shape.y * sy, shape.r * ((sx + sy) / 2), 0, Math.PI * 2);
      if (wantsStroke(st)) ctx.stroke(); else ctx.fill();
      break;
    }
    case 'rect': {
      const x = shape.x * sx, y = shape.y * sy, w = shape.w * sx, h = shape.h * sy;
      if (wantsStroke(st) && !('fill' in (st || {})) && !('gradient' in (st || {}))) ctx.strokeRect(x, y, w, h);
      else { ctx.fillRect(x, y, w, h); if (wantsStroke(st)) ctx.strokeRect(x, y, w, h); }
      break;
    }
    case 'line': {
      ctx.beginPath();
      ctx.moveTo(shape.x1 * sx, shape.y1 * sy);
      ctx.lineTo(shape.x2 * sx, shape.y2 * sy);
      ctx.stroke();
      break;
    }
    case 'arrow': {
      const x1 = shape.x1 * sx, y1 = shape.y1 * sy, x2 = shape.x2 * sx, y2 = shape.y2 * sy;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const head = 8;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(ang - 0.4), y2 - head * Math.sin(ang - 0.4));
      ctx.lineTo(x2 - head * Math.cos(ang + 0.4), y2 - head * Math.sin(ang + 0.4));
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'polyline':
    case 'polygon': {
      const p = shape.points;
      ctx.beginPath();
      ctx.moveTo(p[0] * sx, p[1] * sy);
      for (let i = 2; i + 1 < p.length; i += 2) ctx.lineTo(p[i] * sx, p[i + 1] * sy);
      if (shape.type === 'polygon') {
        ctx.closePath();
        if (wantsFill(st)) ctx.fill();
        if (wantsStroke(st)) ctx.stroke();
      } else {
        ctx.stroke();
      }
      break;
    }
    case 'text': {
      if (!('font' in (st || {}))) ctx.font = '14px Inter, sans-serif';
      ctx.fillText(String(shape.text), shape.x * sx, shape.y * sy);
      break;
    }
    default:
      // Unknown primitive — skip (validation blocks these at approval time).
      break;
  }
}

export function GenericSimulationRenderer({
  runner,
  initialSnapshot,
  aspect = 1.5,
  onError,
}) {
  const canvasRef = useRef(null);
  const latest = useRef(initialSnapshot || null);
  const busy = useRef(false);
  const readoutClock = useRef(0);

  const [running, setRunning] = useState(true);
  const [readouts, setReadouts] = useState(initialSnapshot?.readouts || []);
  // Slider state is the source of truth for controls; setParam echoes to worker.
  const [params, setParams] = useState(initialSnapshot?.params || {});

  const draw = useCallback((ctx, viewport) => {
    const snap = latest.current;
    if (!snap || !snap.state || !Array.isArray(snap.state.shapes)) {
      ctx.fillStyle = '#6B6B72';
      ctx.font = '13px Inter, sans-serif';
      ctx.fillText('Waiting for simulation output…', 12, 22);
      return;
    }
    const { state } = snap;
    const sx = viewport.width / state.width;
    const sy = viewport.height / state.height;
    for (const shape of state.shapes) {
      if (!shape || !PRIMITIVE_TYPES[shape.type]) continue; // defensive skip
      drawShape(ctx, shape, sx, sy);
    }
  }, []);

  // Async render loop: at most one worker tick in flight (skip a frame rather
  // than queue), draw on resolve, throttle readouts to React.
  useAnimationFrame(running, (dt) => {
    if (busy.current || !runner) return;
    busy.current = true;
    runner
      .tick(dt)
      .then((snap) => {
        latest.current = snap;
        canvasRef.current?.redraw();
        readoutClock.current += dt;
        if (readoutClock.current >= READOUT_INTERVAL) {
          readoutClock.current = 0;
          setReadouts(snap.readouts);
        }
        busy.current = false;
      })
      .catch((e) => {
        busy.current = false;
        setRunning(false);
        onError?.(e);
      });
  });

  // Paint the seed frame once on mount.
  useEffect(() => {
    canvasRef.current?.redraw();
  }, []);

  const handleParamChange = (key, value) => {
    runner?.setParam(key, value);
    setParams((prev) => ({ ...prev, [key]: { ...prev[key], value } }));
  };

  const handleReset = async () => {
    if (!runner) return;
    runner.reset();
    try {
      const snap = await runner.tick(0); // pull a fresh post-reset frame
      latest.current = snap;
      setReadouts(snap.readouts);
      setParams(snap.params);
      canvasRef.current?.redraw();
    } catch (e) {
      onError?.(e);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
        <SimulationCanvas ref={canvasRef} draw={draw} aspect={aspect} className="block" />
      </div>
      <SimulationControls
        params={params}
        readouts={readouts}
        running={running}
        onParamChange={handleParamChange}
        onToggle={() => setRunning((r) => !r)}
        onReset={handleReset}
      />
    </div>
  );
}

export default GenericSimulationRenderer;
