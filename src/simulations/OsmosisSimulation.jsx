import { useCallback, useRef, useState } from 'react';
import { useAnimationFrame } from '@/hooks/useAnimationFrame';
import { OsmosisModel } from '@/simulations/models/OsmosisModel';
import { SimulationCanvas } from '@/simulations/components/SimulationCanvas';
import { SimulationControls } from '@/simulations/components/SimulationControls';

const WATER_COLOR = '#3B5BDB'; // accent
const SOLUTE_COLOR = '#E8956E'; // accent.warm
const MEMBRANE_COLOR = '#6B6B72'; // ink.muted
const WATER_RADIUS = 2.5;
const SOLUTE_RADIUS = 6;
const READOUT_INTERVAL = 0.2;

export function OsmosisSimulation() {
  const modelRef = useRef(null);
  if (modelRef.current === null) {
    modelRef.current = new OsmosisModel({ debug: import.meta.env.DEV });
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
    const state = modelRef.current.getState();
    const scaleX = viewport.width / state.width;
    const scaleY = viewport.height / state.height;
    const midX = viewport.width / 2;

    // Membrane: solid segments with gaps at the pores.
    ctx.strokeStyle = MEMBRANE_COLOR;
    ctx.lineWidth = 3;
    ctx.beginPath();
    let segStart = 0;
    for (let p = 0; p < state.poreYs.length; p += 2) {
      ctx.moveTo(midX, segStart * scaleY);
      ctx.lineTo(midX, state.poreYs[p] * scaleY);
      segStart = state.poreYs[p + 1];
    }
    ctx.moveTo(midX, segStart * scaleY);
    ctx.lineTo(midX, viewport.height);
    ctx.stroke();

    ctx.fillStyle = WATER_COLOR;
    for (let i = 0; i < state.water.count; i++) {
      ctx.beginPath();
      ctx.arc(state.water.x[i] * scaleX, state.water.y[i] * scaleY, WATER_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = SOLUTE_COLOR;
    for (const block of state.solute.blocks) {
      for (let i = block.start; i < block.start + block.count; i++) {
        ctx.beginPath();
        ctx.arc(state.solute.x[i] * scaleX, state.solute.y[i] * scaleY, SOLUTE_RADIUS, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, []);

  const handleParamChange = (key, value) => {
    model.setParam(key, value);
    setParamVersion((v) => v + 1);
    canvasRef.current?.redraw(); // solute re-seeds visibly even while paused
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
            <span className="h-2 w-2 rounded-full" style={{ background: WATER_COLOR }} />
            Water — crosses through pores
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full" style={{ background: SOLUTE_COLOR }} />
            Solute — trapped on its side
          </span>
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

export default OsmosisSimulation;
