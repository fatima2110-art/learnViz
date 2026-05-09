import { useMemo, useState } from 'react';
import { Plus, Trash2, X, ChevronUp, ChevronDown, Copy, Check } from 'lucide-react';
import { AnimationPlayer } from '@/components/animation/AnimationPlayer';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

// ── Type catalogue ────────────────────────────────────────────────────────────

const TYPE_GROUPS = [
  {
    name: 'Chemistry', color: '#F59E0B',
    types: [
      { value: 'combustion_reaction', label: 'Combustion' },
      { value: 'acid_base', label: 'Acid-Base' },
      { value: 'displacement', label: 'Displacement' },
    ],
  },
  {
    name: 'Math', color: '#3B82F6',
    types: [
      { value: 'geometric_proof', label: 'Geometric Proof' },
      { value: 'algebra_step', label: 'Algebra Steps' },
      { value: 'graph_plot', label: 'Graph Plot' },
    ],
  },
  {
    name: 'Physics', color: '#8B5CF6',
    types: [
      { value: 'force_simulation', label: 'Force Simulation' },
      { value: 'wave_motion', label: 'Wave Motion' },
      { value: 'circuit', label: 'Circuit' },
    ],
  },
  {
    name: 'Biology', color: '#10B981',
    types: [
      { value: 'cell_process', label: 'Cell Process' },
      { value: 'organ_system', label: 'Organ System' },
      { value: 'life_cycle', label: 'Life Cycle' },
    ],
  },
  {
    name: 'Other', color: '#64748B',
    types: [{ value: 'generic', label: 'Generic' }],
  },
];

const CHEMISTRY_TYPES = new Set(['combustion_reaction', 'acid_base', 'displacement']);
const PHYSICS_FORCE_TYPE = 'force_simulation';

// ── Helpers ───────────────────────────────────────────────────────────────────

function initFromJson(json) {
  if (!json || typeof json !== 'object') {
    return {
      animType: 'generic',
      meta: { equation: '', formula: '' },
      steps: [{ label: '', text: '', duration: 3000, to_x: 0 }],
    };
  }
  const steps = (json.steps ?? []).map((s) => ({
    label: s.label ?? '',
    text: s.text ?? '',
    duration: s.duration ?? 3000,
    to_x: s.animate_block?.to_x ?? 0,
  }));
  if (steps.length === 0) steps.push({ label: '', text: '', duration: 3000, to_x: 0 });
  return {
    animType: json.type ?? 'generic',
    meta: { equation: json.equation ?? '', formula: json.formula ?? '' },
    steps,
  };
}

function buildJson(animType, meta, steps) {
  const out = {
    type: animType,
    steps: steps.map((s) => {
      const step = { label: s.label, text: s.text, duration: s.duration || 3000 };
      if (animType === PHYSICS_FORCE_TYPE) step.animate_block = { to_x: Number(s.to_x) || 0 };
      return step;
    }),
  };
  if (CHEMISTRY_TYPES.has(animType) && meta.equation) out.equation = meta.equation;
  if (animType === PHYSICS_FORCE_TYPE && meta.formula) out.formula = meta.formula;
  return out;
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StepRow({ step, index, total, onChange, onRemove, onMove, showToX }) {
  return (
    <div className="rounded-xl border border-border bg-canvas p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-ink-muted uppercase tracking-wide">Step {index + 1}</span>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => onMove(index, -1)} disabled={index === 0} className="p-1 rounded text-ink-muted hover:text-ink hover:bg-surface disabled:opacity-30"><ChevronUp className="h-3.5 w-3.5" /></button>
          <button type="button" onClick={() => onMove(index, 1)} disabled={index === total - 1} className="p-1 rounded text-ink-muted hover:text-ink hover:bg-surface disabled:opacity-30"><ChevronDown className="h-3.5 w-3.5" /></button>
          <button type="button" onClick={onRemove} disabled={total <= 1} className="p-1 rounded text-ink-muted hover:text-red-600 hover:bg-red-50 disabled:opacity-30"><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
      </div>
      <div className="space-y-2">
        <input
          value={step.label}
          onChange={(e) => onChange('label', e.target.value)}
          placeholder="Step label (e.g. Reactants)"
          className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
        />
        <textarea
          value={step.text}
          onChange={(e) => onChange('text', e.target.value)}
          placeholder="Explanatory text shown below the animation…"
          rows={2}
          className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40 resize-none"
        />
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <label className="block text-[10px] text-ink-muted mb-1">Duration (ms)</label>
            <input
              type="number"
              min={500}
              step={500}
              value={step.duration}
              onChange={(e) => onChange('duration', Number(e.target.value))}
              className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>
          {showToX && (
            <div className="flex-1">
              <label className="block text-[10px] text-ink-muted mb-1">Block X offset</label>
              <input
                type="number"
                min={0}
                max={450}
                step={50}
                value={step.to_x}
                onChange={(e) => onChange('to_x', Number(e.target.value))}
                className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MetaRow({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="block text-xs font-medium text-ink-muted mb-1">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
      />
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export function JSONBuilder({ value, onChange, onClose }) {
  const init = useMemo(() => initFromJson(value), []);
  const [animType, setAnimType] = useState(init.animType);
  const [meta, setMeta] = useState(init.meta);
  const [steps, setSteps] = useState(init.steps);
  const [copied, setCopied] = useState(false);

  const builtJson = useMemo(() => buildJson(animType, meta, steps), [animType, meta, steps]);

  function addStep() {
    setSteps((ss) => [...ss, { label: '', text: '', duration: 3000, to_x: 0 }]);
  }

  function removeStep(i) {
    setSteps((ss) => ss.filter((_, idx) => idx !== i));
  }

  function updateStep(i, key, val) {
    setSteps((ss) => ss.map((s, idx) => (idx === i ? { ...s, [key]: val } : s)));
  }

  function moveStep(i, dir) {
    const ni = i + dir;
    if (ni < 0 || ni >= steps.length) return;
    setSteps((ss) => {
      const copy = [...ss];
      [copy[i], copy[ni]] = [copy[ni], copy[i]];
      return copy;
    });
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(JSON.stringify(builtJson, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function handleSave() {
    onChange(builtJson);
    onClose();
  }

  const showEquation = CHEMISTRY_TYPES.has(animType);
  const showFormula = animType === PHYSICS_FORCE_TYPE;
  const showToX = animType === PHYSICS_FORCE_TYPE;

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-canvas">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3.5 border-b border-border bg-surface shrink-0">
        <h2 className="font-display text-base font-semibold tracking-tight text-ink">
          Animation JSON Builder
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs text-ink-muted hover:text-ink hover:bg-canvas transition-colors"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied!' : 'Copy JSON'}
          </button>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-canvas">
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-hidden flex min-h-0">
        {/* Left — form */}
        <div className="w-[400px] shrink-0 overflow-y-auto border-r border-border p-5 space-y-5">
          {/* Type selector */}
          <div>
            <p className="text-xs font-semibold text-ink-muted uppercase tracking-wide mb-2">Animation Type</p>
            {TYPE_GROUPS.map((group) => (
              <div key={group.name} className="mb-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: group.color }}>
                  {group.name}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {group.types.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setAnimType(t.value)}
                      className={cn(
                        'px-2.5 py-1 rounded-lg text-xs font-medium transition-colors',
                        animType === t.value
                          ? 'bg-accent text-white'
                          : 'bg-ink/5 text-ink-muted hover:text-ink hover:bg-ink/10'
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Type-specific meta fields */}
          {showEquation && (
            <MetaRow
              label="Chemical Equation"
              value={meta.equation}
              onChange={(v) => setMeta((m) => ({ ...m, equation: v }))}
              placeholder="2Mg + O₂ → 2MgO"
            />
          )}
          {showFormula && (
            <MetaRow
              label="Formula"
              value={meta.formula}
              onChange={(v) => setMeta((m) => ({ ...m, formula: v }))}
              placeholder="F = ma"
            />
          )}

          {/* Steps */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-ink-muted uppercase tracking-wide">Steps</p>
              <button
                type="button"
                onClick={addStep}
                className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add step
              </button>
            </div>
            <div className="space-y-3">
              {steps.map((step, i) => (
                <StepRow
                  key={i}
                  step={step}
                  index={i}
                  total={steps.length}
                  onChange={(key, val) => updateStep(i, key, val)}
                  onRemove={() => removeStep(i)}
                  onMove={moveStep}
                  showToX={showToX}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right — live preview */}
        <div className="flex-1 overflow-y-auto p-6">
          <p className="text-xs font-semibold text-ink-muted uppercase tracking-wide mb-4">Live Preview</p>
          <div className="max-w-2xl">
            <AnimationPlayer key={animType} animationJson={builtJson} />
          </div>
          <details className="mt-4">
            <summary className="text-xs text-ink-muted cursor-pointer hover:text-ink">Show raw JSON</summary>
            <pre className="mt-2 rounded-xl border border-border bg-surface p-4 text-[11px] text-ink-muted overflow-x-auto font-mono">
              {JSON.stringify(builtJson, null, 2)}
            </pre>
          </details>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border px-6 py-3.5 flex justify-end gap-3 bg-surface shrink-0">
        <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
        <Button variant="primary" size="sm" onClick={handleSave}>Save to Topic</Button>
      </div>
    </div>
  );
}

export default JSONBuilder;
