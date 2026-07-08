import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

// Generic simulation chrome — works for ANY model implementing the universal
// interface. Renders one slider per entry in `params`, transport buttons, and
// readout chips. Holds no state of its own; the container owns everything.
//
//   params        — model.params (live object; container bumps a version to re-render)
//   readouts      — [{ key, label, value }] from model.getReadouts()
//   running       — boolean
//   onParamChange — (key, value) => void
//   onToggle / onReset — () => void
export function SimulationControls({
  params,
  readouts,
  running,
  onParamChange,
  onToggle,
  onReset,
}) {
  return (
    <div className="flex flex-col gap-6">
      {/* Readouts */}
      <div className="grid grid-cols-3 gap-3">
        {readouts.map((r) => (
          <div
            key={r.key}
            className="rounded-2xl border border-border bg-surface px-3 py-2.5 text-center shadow-soft"
          >
            <div className="font-mono text-lg font-medium text-ink">{r.value}</div>
            <div className="text-xs text-ink-muted">{r.label}</div>
          </div>
        ))}
      </div>

      {/* Parameter sliders */}
      <div className="flex flex-col gap-4">
        {Object.entries(params).map(([key, p]) => (
          <label key={key} className="block">
            <div className="mb-1.5 flex items-baseline justify-between">
              <span className="font-display text-sm font-medium tracking-tight text-ink">
                {p.label}
              </span>
              <span className="font-mono text-sm text-ink-muted">{p.value}</span>
            </div>
            <input
              type="range"
              min={p.min}
              max={p.max}
              step={p.step}
              value={p.value}
              onChange={(e) => onParamChange(key, Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-border accent-accent"
              aria-label={p.label}
            />
            <div className="mt-1 flex justify-between text-xs text-ink-muted">
              <span>{p.min}</span>
              <span>{p.max}</span>
            </div>
          </label>
        ))}
      </div>

      {/* Transport */}
      <div className="flex gap-3">
        <Button onClick={onToggle} size="sm" className="flex-1">
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {running ? 'Pause' : 'Play'}
        </Button>
        <Button onClick={onReset} size="sm" variant="secondary" className="flex-1">
          <RotateCcw className="h-4 w-4" />
          Reset
        </Button>
      </div>
    </div>
  );
}

export default SimulationControls;
