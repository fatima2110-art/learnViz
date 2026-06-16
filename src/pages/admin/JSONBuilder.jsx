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
      // Reactions
      { value: 'combustion_reaction', label: 'Combustion' },
      { value: 'synthesis', label: 'Synthesis' },
      { value: 'decomposition', label: 'Decomposition' },
      { value: 'precipitation', label: 'Precipitation' },
      { value: 'displacement', label: 'Displacement' },
      { value: 'combustion_hydrocarbon', label: 'Combustion (HC)' },
      // States & phase
      { value: 'states_particles', label: 'States (S/L/G)' },
      { value: 'evaporation_boiling', label: 'Evap / Boil' },
      { value: 'condensation', label: 'Condensation' },
      { value: 'melting_freezing', label: 'Melt / Freeze' },
      { value: 'heating_curve', label: 'Heating Curve' },
      { value: 'diffusion', label: 'Diffusion' },
      // Atomic
      { value: 'dalton_model', label: 'Dalton Model' },
      { value: 'thomson_model', label: 'Thomson Model' },
      { value: 'rutherford_model', label: 'Rutherford' },
      { value: 'bohr_model', label: 'Bohr Model' },
      { value: 'quantum_orbital', label: 'Orbitals (s/p)' },
      { value: 'isotopes', label: 'Isotopes' },
      { value: 'electron_configuration', label: 'e⁻ Config' },
      // Periodic
      { value: 'periodic_table_interactive', label: 'Periodic Table' },
      { value: 'periodic_trend', label: 'Periodic Trend' },
      // Bonding
      { value: 'ionic_bond', label: 'Ionic Bond' },
      { value: 'covalent_bond', label: 'Covalent Bond' },
      { value: 'metallic_bond', label: 'Metallic Bond' },
      { value: 'lewis_structure', label: 'Lewis Dots' },
      // Stoichiometry
      { value: 'mole_concept', label: 'Mole Concept' },
      { value: 'balancing_equation', label: 'Balancing' },
      { value: 'limiting_reagent', label: 'Limiting Reagent' },
      // Energetics
      { value: 'energy_diagram', label: 'Energy Diagram' },
      { value: 'exothermic_endothermic', label: 'Exo / Endo' },
      { value: 'bond_energy', label: 'Bond Energy' },
      // Equilibria
      { value: 'dynamic_equilibrium', label: 'Dynamic Eq.' },
      { value: 'le_chatelier', label: 'Le Chatelier' },
      { value: 'reversible_reaction', label: 'Reversible' },
      // Acid-base
      { value: 'acid_base', label: 'Acid-Base (legacy)' },
      { value: 'proton_transfer', label: 'Proton Transfer' },
      { value: 'ph_scale', label: 'pH Scale' },
      { value: 'neutralization', label: 'Neutralization' },
      { value: 'indicator_change', label: 'Indicators' },
      { value: 'acid_strength', label: 'Acid Strength' },
      // Group / reactivity
      { value: 'group_properties', label: 'Group Props' },
      { value: 'reactivity_series', label: 'Reactivity Series' },
      // Environmental
      { value: 'greenhouse_effect', label: 'Greenhouse' },
      { value: 'ozone_layer', label: 'Ozone Layer' },
      { value: 'acid_rain', label: 'Acid Rain' },
      { value: 'water_pollution', label: 'Water Pollution' },
      // Hydrocarbons
      { value: 'hydrocarbon_chain', label: 'HC Chain' },
      { value: 'alkane_alkene_alkyne', label: 'Alkane/ene/yne' },
      { value: 'isomers', label: 'Isomers' },
      // Lab
      { value: 'apparatus_setup', label: 'Apparatus' },
      { value: 'titration', label: 'Titration' },
      { value: 'flame_test', label: 'Flame Test' },
      { value: 'filtration', label: 'Filtration' },
      { value: 'data_plotting', label: 'Data Plot' },
      // Local
      { value: 'concept_map', label: 'Concept Map' },
      { value: 'exotic_states', label: 'Exotic States' },
      { value: 'matter_classification', label: 'Matter Class.' },
      { value: 'allotropes', label: 'Allotropes' },
      { value: 'particle_size_comparison', label: 'Particle Size' },
      { value: 'solubility', label: 'Solubility' },
      { value: 'canal_ray_experiment', label: 'Canal Rays' },
      { value: 'intermolecular_forces', label: 'Intermol. Forces' },
      { value: 'formula_derivation', label: 'Formula Deriv.' },
      { value: 'atmosphere_layers', label: 'Atmosphere' },
      { value: 'fossil_fuels', label: 'Fossil Fuels' },
      { value: 'crystallization', label: 'Crystallization' },
      { value: 'scientific_method_flow', label: 'Sci. Method' },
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

const PHYSICS_FORCE_TYPE = 'force_simulation';

// Top-level keys that initFromJson explicitly maps into form state.
// Any other key is "extra" and must be round-tripped verbatim.
const KNOWN_KEYS = new Set(['type', 'steps', 'equation', 'formula', 'key_points', 'interactive', 'real_life_example']);

// ── Helpers ───────────────────────────────────────────────────────────────────

function initFromJson(json) {
  if (!json || typeof json !== 'object') {
    return {
      animType: 'generic',
      meta: { equation: '', formula_expr: '', formula_phys: '', real_life_example: '' },
      symbols: [],
      keyPoints: [],
      params: [],
      steps: [{ label: '', text: '', duration: 3000, to_x: 0 }],
      extra: {},
    };
  }

  // Preserve any top-level keys the form doesn't know about (e.g. atoms, compounds, bond_diagram).
  const extra = {};
  for (const key of Object.keys(json)) {
    if (!KNOWN_KEYS.has(key)) extra[key] = json[key];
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
    meta: {
      equation: json.equation ?? '',
      // physics templates historically used a plain `formula` string
      formula_phys: typeof json.formula === 'string' ? json.formula : '',
      // chemistry uses formula as an object {expression, symbols[]}
      formula_expr: (json.formula && typeof json.formula === 'object') ? (json.formula.expression ?? '') : '',
      real_life_example: json.real_life_example ?? '',
    },
    symbols: (json.formula && typeof json.formula === 'object' && Array.isArray(json.formula.symbols))
      ? json.formula.symbols.map((s) => ({ sym: s.sym ?? '', meaning: s.meaning ?? '' }))
      : [],
    keyPoints: Array.isArray(json.key_points) ? [...json.key_points] : [],
    params: Array.isArray(json.interactive?.params)
      ? json.interactive.params.map((p) => ({
          id: p.id ?? '',
          label: p.label ?? '',
          min: p.min ?? 0,
          max: p.max ?? 100,
          default: p.default ?? 0,
          step: p.step ?? 1,
          unit: p.unit ?? '',
        }))
      : [],
    steps,
    extra,
  };
}

// FIX (Cause 2 + 3): Fields are included based on content, not animation type.
// Unknown top-level keys from the original JSON are spread first so known keys win on overlap.
function buildJson(animType, meta, symbols, keyPoints, params, steps, extra) {
  const out = {
    // Spread preserved bespoke fields first; explicit keys below override any overlap.
    ...(extra && typeof extra === 'object' ? extra : {}),
    type: animType,
    steps: steps.map((s) => {
      const step = { label: s.label, text: s.text, duration: s.duration || 3000 };
      if (animType === PHYSICS_FORCE_TYPE) step.animate_block = { to_x: Number(s.to_x) || 0 };
      return step;
    }),
  };

  // equation — include whenever non-empty, regardless of animation type
  if (meta.equation) out.equation = meta.equation;

  // formula — object form takes priority when both fields are filled
  if (meta.formula_expr) {
    out.formula = { expression: meta.formula_expr };
    const cleanSyms = symbols.filter((s) => s.sym || s.meaning);
    if (cleanSyms.length) out.formula.symbols = cleanSyms;
  } else if (meta.formula_phys) {
    out.formula = meta.formula_phys;
  }

  // real_life_example — include whenever non-empty
  if (meta.real_life_example) out.real_life_example = meta.real_life_example;

  // key_points — include whenever any entry is non-empty
  const cleanKp = keyPoints.filter((k) => k && k.trim());
  if (cleanKp.length) out.key_points = cleanKp;

  // interactive.params — include whenever any valid entry exists
  const cleanParams = params
    .filter((p) => p.id && p.label)
    .map((p) => ({
      id: p.id,
      label: p.label,
      min: Number(p.min),
      max: Number(p.max),
      default: Number(p.default),
      step: p.step !== '' && p.step !== undefined ? Number(p.step) : 1,
      ...(p.unit ? { unit: p.unit } : {}),
    }));
  if (cleanParams.length) out.interactive = { params: cleanParams };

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

function TextAreaRow({ label, value, onChange, placeholder, rows = 2 }) {
  return (
    <div>
      <label className="block text-xs font-medium text-ink-muted mb-1">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40 resize-none"
      />
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export function JSONBuilder({ value, onChange, onClose }) {
  const init = useMemo(() => initFromJson(value), []);
  const [animType, setAnimType] = useState(init.animType);
  const [meta, setMeta] = useState(init.meta);
  const [symbols, setSymbols] = useState(init.symbols);
  const [keyPoints, setKeyPoints] = useState(init.keyPoints);
  const [params, setParams] = useState(init.params);
  const [steps, setSteps] = useState(init.steps);
  // FIX (Cause 3): persist unknown top-level keys so they survive a form round-trip
  const [extra, setExtra] = useState(init.extra);
  const [copied, setCopied] = useState(false);

  // FIX (Cause 1 + 4): proper Raw JSON tab state
  const [previewTab, setPreviewTab] = useState('preview'); // 'preview' | 'raw'
  const [rawText, setRawText] = useState(null);   // null = "not in raw mode"
  const [rawError, setRawError] = useState(null);
  const [parsedRaw, setParsedRaw] = useState(null);

  // FIX (Cause 2 + 3): pass `extra` into buildJson
  const builtJson = useMemo(
    () => buildJson(animType, meta, symbols, keyPoints, params, steps, extra),
    [animType, meta, symbols, keyPoints, params, steps, extra],
  );
  const builtJsonString = useMemo(() => JSON.stringify(builtJson, null, 2), [builtJson]);

  // When not in raw-edit mode, the textarea tracks the built JSON automatically.
  const displayedRaw = rawText !== null ? rawText : builtJsonString;
  // rawInUse acts as the "rawJsonMode" flag from the spec.
  const rawInUse = rawText !== null && rawError === null && parsedRaw !== null;
  const effectiveJson = rawInUse ? parsedRaw : builtJson;

  // Called by every form-field change to exit raw-JSON mode and re-sync textarea.
  function clearRaw() {
    if (rawText !== null) {
      setRawText(null);
      setRawError(null);
      setParsedRaw(null);
    }
  }

  function handleRawChange(e) {
    const val = e.target.value;
    setRawText(val);
    if (!val.trim()) {
      setRawError('JSON is empty');
      setParsedRaw(null);
      return;
    }
    try {
      const parsed = JSON.parse(val);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        setRawError('JSON must be an object');
        setParsedRaw(null);
        return;
      }
      setRawError(null);
      setParsedRaw(parsed);
      // Re-populate form fields from the parsed JSON so Preview tab stays in sync.
      const next = initFromJson(parsed);
      setAnimType(next.animType);
      setMeta(next.meta);
      setSymbols(next.symbols);
      setKeyPoints(next.keyPoints);
      setParams(next.params);
      setSteps(next.steps);
      setExtra(next.extra);
    } catch (err) {
      setRawError(err.message);
      setParsedRaw(null);
    }
  }

  function addStep() { clearRaw(); setSteps((ss) => [...ss, { label: '', text: '', duration: 3000, to_x: 0 }]); }
  function removeStep(i) { clearRaw(); setSteps((ss) => ss.filter((_, idx) => idx !== i)); }
  function updateStep(i, key, val) { clearRaw(); setSteps((ss) => ss.map((s, idx) => (idx === i ? { ...s, [key]: val } : s))); }
  function moveStep(i, dir) {
    const ni = i + dir;
    if (ni < 0 || ni >= steps.length) return;
    clearRaw();
    setSteps((ss) => {
      const copy = [...ss];
      [copy[i], copy[ni]] = [copy[ni], copy[i]];
      return copy;
    });
  }

  function addSymbol()    { clearRaw(); setSymbols((s) => [...s, { sym: '', meaning: '' }]); }
  function removeSymbol(i){ clearRaw(); setSymbols((s) => s.filter((_, idx) => idx !== i)); }
  function updateSymbol(i, key, v) { clearRaw(); setSymbols((ss) => ss.map((s, idx) => (idx === i ? { ...s, [key]: v } : s))); }

  function addKp()    { clearRaw(); setKeyPoints((k) => [...k, '']); }
  function removeKp(i){ clearRaw(); setKeyPoints((k) => k.filter((_, idx) => idx !== i)); }
  function updateKp(i, v) { clearRaw(); setKeyPoints((ks) => ks.map((k, idx) => (idx === i ? v : k))); }

  function addParam()    { clearRaw(); setParams((p) => [...p, { id: '', label: '', min: 0, max: 100, default: 0, step: 1, unit: '' }]); }
  function removeParam(i){ clearRaw(); setParams((p) => p.filter((_, idx) => idx !== i)); }
  function updateParam(i, key, v) { clearRaw(); setParams((ps) => ps.map((p, idx) => (idx === i ? { ...p, [key]: v } : p))); }

  async function handleCopy() {
    await navigator.clipboard.writeText(JSON.stringify(effectiveJson, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  // FIX (Cause 1): disabled while raw JSON is invalid; saves effectiveJson (raw or built)
  const saveDisabled = rawText !== null && rawError !== null;

  function handleSave() {
    if (saveDisabled) return;
    onChange(effectiveJson);
    onClose();
  }

  // Form-field visibility — unchanged from original; controls form UI only.
  // buildJson now includes fields based on content regardless of these flags.
  const showEquation    = animType !== PHYSICS_FORCE_TYPE;
  const showChemMeta    = true; // show key_points / formula / real_life_example for all types
  const showPhysFormula = animType === PHYSICS_FORCE_TYPE;
  const showToX         = animType === PHYSICS_FORCE_TYPE;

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
        <div className="w-[420px] shrink-0 overflow-y-auto border-r border-border p-5 space-y-5">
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
                      onClick={() => { clearRaw(); setAnimType(t.value); }}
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

          {/* equation — shown for all non-physics-force types */}
          {showEquation && (
            <MetaRow
              label="Chemical / Reaction Equation"
              value={meta.equation}
              onChange={(v) => { clearRaw(); setMeta((m) => ({ ...m, equation: v })); }}
              placeholder="2Mg + O₂ → 2MgO"
            />
          )}
          {showPhysFormula && (
            <MetaRow
              label="Formula"
              value={meta.formula_phys}
              onChange={(v) => { clearRaw(); setMeta((m) => ({ ...m, formula_phys: v })); }}
              placeholder="F = ma"
            />
          )}

          {/* Meta fields shown for all types so no content is silently hidden */}
          {showChemMeta && (
            <>
              {/* Formula box */}
              {!showPhysFormula && (
                <div className="space-y-2">
                  <MetaRow
                    label="Formula expression"
                    value={meta.formula_expr}
                    onChange={(v) => { clearRaw(); setMeta((m) => ({ ...m, formula_expr: v })); }}
                    placeholder="NaCl"
                  />
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-ink-muted">Formula symbols</p>
                    <button type="button" onClick={addSymbol} className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
                      <Plus className="h-3.5 w-3.5" /> Add symbol
                    </button>
                  </div>
                  {symbols.map((s, i) => (
                    <div key={i} className="rounded-lg border border-border bg-canvas p-2 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <input
                          value={s.sym}
                          onChange={(e) => updateSymbol(i, 'sym', e.target.value)}
                          placeholder="Na⁺"
                          className="flex-1 rounded-md border border-border bg-surface px-2 py-1 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                        />
                        <button type="button" onClick={() => removeSymbol(i)} className="p-1 rounded text-ink-muted hover:text-red-600 hover:bg-red-50">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        value={s.meaning}
                        onChange={(e) => updateSymbol(i, 'meaning', e.target.value)}
                        placeholder="Sodium cation — lost 1 electron"
                        className="w-full rounded-md border border-border bg-surface px-2 py-1 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Key points */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-xs font-medium text-ink-muted">Key points</p>
                  <button type="button" onClick={addKp} className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
                    <Plus className="h-3.5 w-3.5" /> Add point
                  </button>
                </div>
                <div className="space-y-1.5">
                  {keyPoints.map((k, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input
                        value={k}
                        onChange={(e) => updateKp(i, e.target.value)}
                        placeholder="One concise fact students should remember"
                        className="flex-1 rounded-md border border-border bg-canvas px-2 py-1 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
                      />
                      <button type="button" onClick={() => removeKp(i)} className="p-1 rounded text-ink-muted hover:text-red-600 hover:bg-red-50">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Real-life example */}
              <TextAreaRow
                label="Real-life example"
                value={meta.real_life_example}
                onChange={(v) => { clearRaw(); setMeta((m) => ({ ...m, real_life_example: v })); }}
                placeholder="Table salt on your food is a giant ionic lattice…"
              />

              {/* Interactive params */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-xs font-medium text-ink-muted">Interactive sliders</p>
                  <button type="button" onClick={addParam} className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
                    <Plus className="h-3.5 w-3.5" /> Add slider
                  </button>
                </div>
                <div className="space-y-2">
                  {params.map((p, i) => (
                    <div key={i} className="rounded-lg border border-border bg-canvas p-2 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <input value={p.id} onChange={(e) => updateParam(i, 'id', e.target.value)} placeholder="param_id" className="flex-1 rounded-md border border-border bg-surface px-2 py-1 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent/40" />
                        <input value={p.label} onChange={(e) => updateParam(i, 'label', e.target.value)} placeholder="Label" className="flex-1 rounded-md border border-border bg-surface px-2 py-1 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent/40" />
                        <button type="button" onClick={() => removeParam(i)} className="p-1 rounded text-ink-muted hover:text-red-600 hover:bg-red-50">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-5 gap-1.5">
                        <input type="number" value={p.min} onChange={(e) => updateParam(i, 'min', e.target.value)} placeholder="min" className="rounded-md border border-border bg-surface px-1.5 py-1 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent/40" />
                        <input type="number" value={p.max} onChange={(e) => updateParam(i, 'max', e.target.value)} placeholder="max" className="rounded-md border border-border bg-surface px-1.5 py-1 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent/40" />
                        <input type="number" value={p.default} onChange={(e) => updateParam(i, 'default', e.target.value)} placeholder="default" className="rounded-md border border-border bg-surface px-1.5 py-1 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent/40" />
                        <input type="number" value={p.step} onChange={(e) => updateParam(i, 'step', e.target.value)} placeholder="step" className="rounded-md border border-border bg-surface px-1.5 py-1 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent/40" />
                        <input value={p.unit} onChange={(e) => updateParam(i, 'unit', e.target.value)} placeholder="unit" className="rounded-md border border-border bg-surface px-1.5 py-1 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent/40" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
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

        {/* Right — tabbed preview / raw JSON editor */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col">
          {/* Tab bar */}
          <div className="flex items-center gap-1 mb-4">
            {['preview', 'raw'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setPreviewTab(tab)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                  previewTab === tab
                    ? 'bg-accent text-white'
                    : 'text-ink-muted hover:text-ink hover:bg-ink/5'
                )}
              >
                {tab === 'preview' ? 'Preview' : 'Raw JSON'}
              </button>
            ))}
            {/* Validation badge — visible in raw tab */}
            {previewTab === 'raw' && rawText !== null && (
              <span className={cn('ml-2 text-xs font-medium', rawError ? 'text-red-600' : 'text-emerald-600')}>
                {rawError ? `Invalid JSON: ${rawError}` : 'Valid JSON ✓'}
              </span>
            )}
          </div>

          {previewTab === 'preview' ? (
            <div className="max-w-2xl">
              <AnimationPlayer key={animType} animationJson={effectiveJson} />
            </div>
          ) : (
            /* FIX (Cause 1): fully editable raw JSON textarea */
            <div className="flex flex-col flex-1 gap-2">
              <p className="text-[11px] text-ink-muted">
                Editing raw JSON overrides the form. Touch any form field to switch back.
              </p>
              <textarea
                value={displayedRaw}
                onChange={handleRawChange}
                spellCheck={false}
                wrap="off"
                className="flex-1 w-full rounded-xl border border-border bg-surface p-4 text-[11px] text-ink font-mono resize-y whitespace-pre overflow-auto focus:outline-none focus:ring-2 focus:ring-accent/40"
                style={{ minHeight: 400 }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border px-6 py-3.5 flex justify-end gap-3 bg-surface shrink-0">
        <Button variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
        {/* FIX (Cause 1): disabled while raw JSON is syntactically invalid */}
        <Button variant="primary" size="sm" onClick={handleSave} disabled={saveDisabled}>
          Save to Topic
        </Button>
      </div>
    </div>
  );
}

export default JSONBuilder;
