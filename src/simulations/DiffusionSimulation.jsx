import { useCallback, useRef, useState } from 'react';
import { useAnimationFrame } from '@/hooks/useAnimationFrame';
import { DiffusionModel } from '@/simulations/models/DiffusionModel';
import { SimulationCanvas } from '@/simulations/components/SimulationCanvas';
import { SimulationControls } from '@/simulations/components/SimulationControls';

const PARTICLE_COLOR = '#3B5BDB'; // accent
const PARTICLE_RADIUS = 3.5;
const READOUT_INTERVAL = 0.2; // sync readout labels to React at ~5 Hz

// Container wiring model + loop + canvas + controls. The model lives in a
// ref and mutates freely at 60fps; React state is touched only for the
// chrome (play/pause, slider positions, throttled readout text).
export function DiffusionSimulation() {
  const modelRef = useRef(null);
  if (modelRef.current === null) {
    modelRef.current = new DiffusionModel({ debug: import.meta.env.DEV });
  }
  const model = modelRef.current;

  const canvasRef = useRef(null);
  const readoutClock = useRef(0);

  const [running, setRunning] = useState(true);
  const [readouts, setReadouts] = useState(() => model.getReadouts());
  // Params live on the model; this counter just re-renders the sliders.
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
    const state = modelRef.current.getState();
    const scaleX = viewport.width / state.width;
    const scaleY = viewport.height / state.height;

    // Dashed midline separating the two halves.
    ctx.strokeStyle = '#EBE8E2';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(viewport.width / 2, 0);
    ctx.lineTo(viewport.width / 2, viewport.height);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = PARTICLE_COLOR;
    for (let i = 0; i < state.count; i++) {
      ctx.beginPath();
      ctx.arc(
        state.x[i] * scaleX,
        state.y[i] * scaleY,
        PARTICLE_RADIUS,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }, []);

  const handleParamChange = (key, value) => {
    model.setParam(key, value);
    setParamVersion((v) => v + 1);
  };

  const handleReset = () => {
    model.reset();
    readoutClock.current = 0;
    setReadouts(model.getReadouts());
    canvasRef.current?.redraw(); // reflect the reset even while paused
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
        <SimulationCanvas ref={canvasRef} draw={draw} aspect={1.5} className="block" />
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

export default DiffusionSimulation;
