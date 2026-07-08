import { useCallback, useRef, useState } from 'react';
import { useAnimationFrame } from '@/hooks/useAnimationFrame';
import { TorqueModel } from '@/simulations/models/TorqueModel';
import { SimulationCanvas } from '@/simulations/components/SimulationCanvas';
import { SimulationControls } from '@/simulations/components/SimulationControls';

const BEAM_COLOR = '#1A1A1F';   // ink
const PIVOT_COLOR = '#E8956E';  // accent.warm
const HANDLE_COLOR = '#3B5BDB'; // accent
const FORCE_COLOR = '#0F766E';  // premium
const READOUT_INTERVAL = 0.15;

// Built-in Torque simulation: a lever that genuinely rotates based on
// Force × Moment arm. Container owns the model (ref) and draws the rotating
// beam imperatively each frame.
export function TorqueSimulation() {
  const modelRef = useRef(null);
  if (modelRef.current === null) {
    modelRef.current = new TorqueModel({ debug: import.meta.env.DEV });
  }
  const model = modelRef.current;

  const canvasRef = useRef(null);
  const readoutClock = useRef(0);

  const [running, setRunning] = useState(true);
  const [readouts, setReadouts] = useState(() => model.getReadouts());
  const [, setParamVersion] = useState(0);

  useAnimationFrame(running, (dt) => {
    model.step(dt);
    canvasRef.current?.redraw();
    readoutClock.current += dt;
    if (readoutClock.current >= READOUT_INTERVAL) {
      readoutClock.current = 0;
      setReadouts(model.getReadouts());
    }
  });

  const draw = useCallback((ctx, viewport) => {
    const s = modelRef.current.getState();
    const sx = viewport.width / s.width;
    const sy = viewport.height / s.height;
    const px = s.pivotX * sx;
    const py = s.pivotY * sy;

    // Rotating beam (both sides of the pivot for a real lever look).
    const dx = Math.cos(s.angle);
    const dy = Math.sin(s.angle);
    const endX = px + dx * s.beamLen * sx;
    const endY = py + dy * s.beamLen * sy;
    const backX = px - dx * 30 * sx;
    const backY = py - dy * 30 * sy;

    ctx.strokeStyle = BEAM_COLOR;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(backX, backY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Force arrow: perpendicular to the beam at its end, length scaled by force.
    const perpX = Math.cos(s.angle + Math.PI / 2);
    const perpY = Math.sin(s.angle + Math.PI / 2);
    const fLen = (10 + s.force * 0.6);
    const fx = endX + perpX * fLen;
    const fy = endY + perpY * fLen;
    ctx.strokeStyle = FORCE_COLOR;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(fx, fy);
    ctx.stroke();
    // arrowhead
    const ah = 7;
    const ang = Math.atan2(fy - endY, fx - endX);
    ctx.fillStyle = FORCE_COLOR;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx - ah * Math.cos(ang - 0.4), fy - ah * Math.sin(ang - 0.4));
    ctx.lineTo(fx - ah * Math.cos(ang + 0.4), fy - ah * Math.sin(ang + 0.4));
    ctx.closePath();
    ctx.fill();

    // End handle + pivot.
    ctx.fillStyle = HANDLE_COLOR;
    ctx.beginPath();
    ctx.arc(endX, endY, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PIVOT_COLOR;
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  const handleParamChange = (key, value) => {
    model.setParam(key, value);
    setParamVersion((v) => v + 1);
    setReadouts(model.getReadouts()); // torque number updates instantly
  };

  const handleReset = () => {
    model.reset();
    readoutClock.current = 0;
    setReadouts(model.getReadouts());
    canvasRef.current?.redraw();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
        <SimulationCanvas ref={canvasRef} draw={draw} aspect={1.5} className="block" />
        <div className="flex gap-6 border-t border-border px-4 py-2.5 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: PIVOT_COLOR }} /> Pivot
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: FORCE_COLOR }} /> Force
          </span>
          <span>More force or a longer arm → faster turn</span>
        </div>
      </div>
      <SimulationControls
        params={model.params}
        readouts={readouts}
        running={running}
        onParamChange={handleParamChange}
        onToggle={() => setRunning((r) => !r)}
        onReset={handleReset}
      />
    </div>
  );
}

export default TorqueSimulation;
