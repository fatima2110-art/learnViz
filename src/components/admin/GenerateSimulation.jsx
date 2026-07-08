import { useEffect, useRef, useState } from 'react';
import {
  Sparkles, Check, X, Loader2, Plus, Trash2, Save, AlertTriangle,
  ChevronDown, ChevronRight, ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { validateModelCode } from '@/lib/simulations/validateModelCode';
import { SandboxedModelRunner } from '@/lib/simulations/SandboxedModelRunner';
import { runInvariantChecks } from '@/lib/simulations/runInvariantChecks';
import { GenericSimulationRenderer } from '@/simulations/components/GenericSimulationRenderer';
import { generateSimulation, mockGenerateSimulation } from '@/lib/simulations/generateSimulation';
import { slugify, isSimKeyTaken, saveGeneratedSim, linkTopicToSim } from '@/lib/simulations/registry';
import { DRAW_SPEC_VERSION } from '@/lib/simulations/drawSpec';
import { getAllSubjects, getAllChapters, getAllTopics, getTopicForEdit } from '@/lib/queries/admin';

// Safety checks are ALWAYS enabled — the author never has to think about them.
const ALWAYS_INVARIANTS = ['finite', 'shape_count_constant', 'state_in_bounds', 'params_clamped'];

// Plain-language names for the safety checks (author never sees the internal ids).
const CHECK_LABELS = {
  draw_valid: 'The picture is drawn correctly',
  finite: 'No broken or runaway numbers',
  shape_count_constant: 'Nothing randomly appears or vanishes',
  state_in_bounds: 'Everything stays inside the frame',
  params_clamped: 'The sliders stay within their limits',
};

const EXAMPLES = [
  {
    label: 'Gas particles in a box',
    text: 'Lots of tiny particles bounce around inside a box. When the temperature is higher they move faster and spread out more quickly. Students change the temperature and watch how the motion changes.',
  },
  {
    label: 'Projectile / cannonball',
    text: 'A ball is launched from the ground at an angle and follows a curved path under gravity, landing further away. Students change the launch speed and the angle, and see how far it flies and how high it goes.',
  },
  {
    label: 'Pendulum swing',
    text: 'A weight hangs from a string and swings back and forth. A longer string swings more slowly. Students change the string length and the starting angle and watch the swing.',
  },
];

const emptyParam = () => ({ name: '', low: 0, high: 10 });

export function GenerateSimulation() {
  // Friendly inputs
  const [label, setLabel] = useState('');
  const [description, setDescription] = useState('');
  const [controls, setControls] = useState([{ name: 'Temperature', low: 1, high: 10 }]);
  const [useMock, setUseMock] = useState(false);

  // Topic picker — Class → Subject → Chapter → Topic cascade (like the Engine page)
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);
  const [classLevel, setClassLevel] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState('');

  // Advanced (hidden by default)
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [simKey, setSimKey] = useState('');
  const [keyEdited, setKeyEdited] = useState(false);
  const [readouts, setReadouts] = useState('');
  const [showCode, setShowCode] = useState(false);

  // Pipeline state
  const [keyStatus, setKeyStatus] = useState(null);
  const [code, setCode] = useState('');
  const [staticResult, setStaticResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState('idle'); // idle | generating | previewing | checking | ready
  const [initialSnapshot, setInitialSnapshot] = useState(null);
  const [previewReady, setPreviewReady] = useState(false);
  const [checks, setChecks] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [banner, setBanner] = useState(null); // {kind, text}

  const runnerRef = useRef(null);

  useEffect(() => () => runnerRef.current?.terminate(), []);

  // Load subjects once for the cascade.
  useEffect(() => {
    let cancelled = false;
    getAllSubjects().then(({ data }) => { if (!cancelled && data) setSubjects(data); });
    return () => { cancelled = true; };
  }, []);

  // Subject → chapters
  useEffect(() => {
    if (!subjectId) { setChapters([]); return; }
    getAllChapters(subjectId).then(({ data }) => setChapters(data || []));
  }, [subjectId]);

  // Chapter → topics
  useEffect(() => {
    if (!chapterId) { setTopics([]); return; }
    getAllTopics(chapterId).then(({ data }) => setTopics(data || []));
  }, [chapterId]);

  const classLevels = [...new Set(subjects.map((s) => s.class_level))].sort((a, b) => a - b);
  const subjectsForClass = subjects.filter((s) => s.class_level === Number(classLevel));

  // Picking a topic fetches its full content and pre-fills name + description.
  async function handlePickTopic(id) {
    setSelectedTopicId(id);
    if (!id) return;
    const { data: t } = await getTopicForEdit(id);
    if (!t) return;
    setLabel(t.title || '');
    setKeyEdited(false); // let the key re-derive from the new title
    const explanation = (t.explanation || '').replace(/\s+/g, ' ').trim();
    setDescription(
      explanation
        ? `Create an interactive simulation for the lesson "${t.title}". ${explanation}`
        : `Create an interactive simulation for the lesson "${t.title}".`,
    );
  }

  // Auto-generate a hidden key from the name until the author edits it.
  useEffect(() => {
    if (!keyEdited) setSimKey(slugify(label));
  }, [label, keyEdited]);

  useEffect(() => {
    if (!simKey) { setKeyStatus(null); return undefined; }
    let cancelled = false;
    const t = setTimeout(async () => {
      const res = await isSimKeyTaken(simKey);
      if (!cancelled) setKeyStatus(res);
    }, 400);
    return () => { cancelled = true; clearTimeout(t); };
  }, [simKey]);

  function teardownPreview() {
    runnerRef.current?.terminate();
    runnerRef.current = null;
    setPreviewReady(false);
    setInitialSnapshot(null);
  }

  // Turn friendly controls into the technical param spec (key/label/min/max/step/default).
  function buildParams() {
    return controls
      .filter((c) => c.name.trim())
      .map((c) => {
        const min = Number(c.low);
        const max = Number(c.high);
        const range = Math.abs(max - min) || 1;
        const step = range >= 20 ? 1 : range >= 4 ? 0.5 : 0.1;
        return {
          name: slugify(c.name).replace(/-/g, '_') || 'value',
          label: c.name.trim(),
          min, max, step,
          default: Math.round(((min + max) / 2) * 100) / 100,
        };
      });
  }

  function buildSpec() {
    return {
      label,
      sim_key: simKey,
      description,
      params: buildParams(),
      readouts: readouts.split('\n').map((s) => s.trim()).filter(Boolean),
      invariants: [], // safety checks are automatic; nothing for the author to declare
    };
  }

  // One button does everything: create → preview → safety-check.
  async function handleCreate() {
    setBanner(null);
    setSaved(false);
    setChecks(null);
    teardownPreview();
    setBusy(true);
    try {
      // 1. Generate
      setPhase('generating');
      const spec = buildSpec();
      const res = useMock ? mockGenerateSimulation(spec) : await generateSimulation(spec);
      if (res.error) {
        setBanner({ kind: 'error', text: friendlyGenError(res) });
        return;
      }
      const newCode = res.model_code;
      setCode(newCode);

      // 2. Validate + load into the safe sandbox
      const check = validateModelCode(newCode);
      setStaticResult(check);
      if (!check.ok) {
        setBanner({ kind: 'error', text: 'The AI produced something that didn’t look right. Please tweak your description and try again, or turn on Demo mode.' });
        return;
      }
      setPhase('previewing');
      const runner = new SandboxedModelRunner();
      await runner.init(newCode, { config: {} });
      const snap = await runner.tick(0);
      runnerRef.current = runner;
      setInitialSnapshot(snap);
      setPreviewReady(true);

      // 3. Auto safety-check
      setPhase('checking');
      const result = await runInvariantChecks(runner, {
        declaredInvariants: ALWAYS_INVARIANTS, steps: 300, dt: 1 / 60,
      });
      setChecks(result);
      setPhase('ready');
      setBanner(
        result.pass
          ? { kind: 'success', text: 'Your simulation is ready. Play with it below — if it looks right, save it.' }
          : { kind: 'error', text: 'The simulation ran but didn’t pass every safety check. You can adjust your description and create it again.' },
      );
    } catch (e) {
      setBanner({ kind: 'error', text: `Something went wrong while building the simulation: ${e.message}` });
    } finally {
      setBusy(false);
      setPhase((p) => (p === 'ready' ? 'ready' : 'idle'));
    }
  }

  const canSave = staticResult?.ok && checks?.pass && simKey && !keyStatus?.taken && !saving;

  // Explain WHY save is disabled, so it never just looks broken.
  const saveBlockReason = (canSave || saved) ? null
    : !staticResult?.ok ? 'The generated code has problems — generate again.'
    : !checks ? 'Click “Create simulation” first so it can be checked.'
    : !checks.pass ? 'Some safety checks didn’t pass — adjust the description and create again.'
    : !simKey ? 'Give the simulation a name at the top.'
    : keyStatus?.taken ? `The name “${simKey}” is already used — change the name (Advanced options).`
    : null;

  async function handleSave() {
    setSaving(true);
    setBanner(null);
    try {
      const { error } = await saveGeneratedSim({
        sim_key: simKey,
        label,
        model_code: code,
        default_params: initialSnapshot?.params || {},
        declared_invariants: ALWAYS_INVARIANTS,
        draw_spec_version: DRAW_SPEC_VERSION,
      });
      if (error) { setBanner({ kind: 'error', text: `Couldn’t save: ${error.message}` }); return; }

      // If the author started from a topic, attach the sim to it so that lesson plays it.
      let linkNote = ' It’s now available when adding a topic.';
      if (selectedTopicId) {
        const { error: linkErr } = await linkTopicToSim(selectedTopicId, simKey);
        linkNote = linkErr
          ? ` Saved, but couldn’t attach it to the topic automatically (${linkErr.message}).`
          : ' It’s now attached to the selected topic.';
      }
      setSaved(true);
      setBanner({ kind: 'success', text: `Saved “${label}”.${linkNote}` });
    } finally {
      setSaving(false);
    }
  }

  const phaseLabel = {
    generating: 'Creating the simulation…',
    previewing: 'Loading a safe preview…',
    checking: 'Checking it’s stable and safe…',
  }[phase];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">Create a Simulation</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Describe the simulation you want in plain English. We build it, show you a live preview, and
          automatically make sure it’s safe and stable before you save it. No coding needed.
        </p>
      </header>

      {banner && (
        <div className={cn(
          'rounded-2xl border px-4 py-3 text-sm',
          banner.kind === 'success' ? 'border-premium/30 bg-premium/5 text-premium' : 'border-red-200 bg-red-50 text-red-700',
        )}>
          {banner.text}
        </div>
      )}

      {/* Step 1 — describe */}
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
        {subjects.length > 0 && (
          <div className="mb-5 rounded-xl border border-accent/20 bg-accent/5 p-3">
            <span className="mb-2 block text-sm font-medium text-ink">
              Start from a topic <span className="font-normal text-ink-muted">(pick a lesson to fill everything in)</span>
            </span>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <select value={classLevel}
                onChange={(e) => { setClassLevel(e.target.value); setSubjectId(''); setChapterId(''); setSelectedTopicId(''); }}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm">
                <option value="">Class…</option>
                {classLevels.map((c) => <option key={c} value={c}>Class {c}</option>)}
              </select>
              <select value={subjectId} disabled={!classLevel}
                onChange={(e) => { setSubjectId(e.target.value); setChapterId(''); setSelectedTopicId(''); }}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm disabled:opacity-50">
                <option value="">Subject…</option>
                {subjectsForClass.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select value={chapterId} disabled={!subjectId}
                onChange={(e) => { setChapterId(e.target.value); setSelectedTopicId(''); }}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm disabled:opacity-50">
                <option value="">Chapter…</option>
                {chapters.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
              <select value={selectedTopicId} disabled={!chapterId}
                onChange={(e) => handlePickTopic(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm disabled:opacity-50">
                <option value="">Topic…</option>
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}{t.animation_type === 'simulation' ? '  ✓ has sim' : ''}
                  </option>
                ))}
              </select>
            </div>
            {selectedTopicId && (
              <span className="mt-2 block text-xs text-ink-muted">
                Name and description filled in below — review, tweak if needed, then create. Saving will attach the simulation to this topic.
              </span>
            )}
          </div>
        )}

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-ink">What is it called?</span>
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Gas in a Box"
            className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm" />
        </label>

        <div className="mt-5">
          <span className="mb-1 block text-sm font-medium text-ink">Describe what students should see and do</span>
          <p className="mb-2 text-xs text-ink-muted">
            Explain it like you would to a student: what’s on screen, what moves, and what changes when they
            adjust the controls. The more specific, the better.
          </p>
          <div className="mb-2 flex flex-wrap gap-1.5">
            <span className="text-xs text-ink-muted">Need a start? Try:</span>
            {EXAMPLES.map((ex) => (
              <button key={ex.label} type="button"
                onClick={() => { setDescription(ex.text); if (!label) setLabel(ex.label); }}
                className="rounded-full border border-border bg-canvas px-2.5 py-0.5 text-xs text-accent hover:bg-accent/5">
                {ex.label}
              </button>
            ))}
          </div>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4}
            placeholder="Lots of tiny particles bounce around inside a box. When the temperature is higher they move faster…"
            className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm" />
        </div>

        {/* Controls */}
        <div className="mt-5">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-sm font-medium text-ink">What can students change? <span className="font-normal text-ink-muted">(optional)</span></span>
            <button type="button" onClick={() => setControls((c) => [...c, emptyParam()])}
              className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
              <Plus className="h-3 w-3" /> Add a control
            </button>
          </div>
          <p className="mb-2 text-xs text-ink-muted">Each control becomes a slider. Give it a name and the lowest / highest value.</p>
          <div className="space-y-2">
            {controls.map((c, i) => (
              <div key={i} className="flex items-center gap-2">
                <input value={c.name} placeholder="Control name (e.g. Temperature)"
                  onChange={(e) => setControls((arr) => arr.map((x, j) => j === i ? { ...x, name: e.target.value } : x))}
                  className="flex-1 rounded-lg border border-border bg-canvas px-3 py-1.5 text-sm" />
                <span className="text-xs text-ink-muted">from</span>
                <input type="number" value={c.low} title="Lowest value"
                  onChange={(e) => setControls((arr) => arr.map((x, j) => j === i ? { ...x, low: e.target.value } : x))}
                  className="w-20 rounded-lg border border-border bg-canvas px-2 py-1.5 text-sm" />
                <span className="text-xs text-ink-muted">to</span>
                <input type="number" value={c.high} title="Highest value"
                  onChange={(e) => setControls((arr) => arr.map((x, j) => j === i ? { ...x, high: e.target.value } : x))}
                  className="w-20 rounded-lg border border-border bg-canvas px-2 py-1.5 text-sm" />
                <button type="button" onClick={() => setControls((arr) => arr.filter((_, j) => j !== i))}
                  className="p-1 text-ink-muted hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>

        {/* Advanced disclosure */}
        <div className="mt-5 border-t border-border pt-4">
          <button type="button" onClick={() => setShowAdvanced((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink">
            {showAdvanced ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            Advanced options (optional)
          </button>
          {showAdvanced && (
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-ink-muted">Internal ID</span>
                <input value={simKey} onChange={(e) => { setKeyEdited(true); setSimKey(slugify(e.target.value)); }}
                  className="w-full rounded-xl border border-border bg-canvas px-3 py-2 font-mono text-sm" />
                {keyStatus?.taken && <span className="mt-1 block text-xs text-red-600">Already used — choose another name.</span>}
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-ink-muted">Numbers to display (one per line)</span>
                <textarea value={readouts} onChange={(e) => setReadouts(e.target.value)} rows={2}
                  placeholder={'Average speed\nParticles on the left'}
                  className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm" />
              </label>
            </div>
          )}
        </div>

        {/* Create */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button onClick={handleCreate} disabled={busy || !label || !description} size="lg">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {busy ? (phaseLabel || 'Working…') : 'Create simulation'}
          </Button>
          <label className="flex items-center gap-1.5 text-xs text-ink-muted">
            <input type="checkbox" checked={useMock} onChange={(e) => setUseMock(e.target.checked)} className="h-3.5 w-3.5 accent-accent" />
            Demo mode (make a sample without AI)
          </label>
        </div>
      </section>

      {/* Step 2 — preview + auto safety result */}
      {previewReady && (
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold tracking-tight text-ink">Preview — try the sliders</h2>
            {checks && (
              <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
                checks.pass ? 'bg-premium/10 text-premium' : 'bg-red-100 text-red-700')}>
                {checks.pass ? <ShieldCheck className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                {checks.pass ? 'Looks stable and safe' : 'Some safety checks failed'}
              </span>
            )}
          </div>
          <GenericSimulationRenderer
            key={code.length + '-' + simKey}
            runner={runnerRef.current}
            initialSnapshot={initialSnapshot}
            onError={(e) => setBanner({ kind: 'error', text: `The simulation hit a problem while running: ${e.message}` })}
          />
          {checks && (
            <ul className="mt-4 grid gap-1 sm:grid-cols-2">
              {checks.results.map((r) => (
                <li key={r.id} className="flex items-start gap-2 text-xs">
                  {r.pass ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-premium" /> : <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />}
                  <span className={r.pass ? 'text-ink-muted' : 'text-red-600'}>
                    {CHECK_LABELS[r.id] || r.label}{!r.pass && r.detail ? ` — ${r.detail}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {/* Technical code, tucked away */}
          <div className="mt-4 border-t border-border pt-3">
            <button type="button" onClick={() => setShowCode((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink">
              {showCode ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              View the generated code (for developers)
            </button>
            {showCode && (
              <textarea value={code} onChange={(e) => setCode(e.target.value)} rows={12} spellCheck={false}
                className="mt-2 w-full rounded-xl border border-border bg-canvas p-3 font-mono text-xs leading-relaxed" />
            )}
          </div>
        </section>
      )}

      {/* Step 3 — save */}
      {previewReady && (
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-sm font-semibold tracking-tight text-ink">Happy with it?</h2>
              <p className="text-xs text-ink-muted">
                {checks?.pass ? 'Save it to use in your topics.' : 'Saving unlocks once all safety checks pass.'}
              </p>
            </div>
            <div className="text-right">
              <Button onClick={handleSave} disabled={!canSave} size="lg">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                {saved ? 'Saved' : 'Save simulation'}
              </Button>
              {saveBlockReason && (
                <p className="mt-1.5 max-w-[16rem] text-xs text-ink-muted">{saveBlockReason}</p>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function friendlyGenError(res) {
  if (res.error === 'not_signed_in') return 'Please sign in again, then try creating the simulation.';
  if (res.error === 'invoke_failed' || res.error === 'missing_gemini_key' || res.error === 'generation_failed') {
    return 'The AI service isn’t available right now. You can turn on Demo mode to make a sample simulation without AI.';
  }
  return `Couldn’t create the simulation${res.detail ? ` — ${res.detail}` : ''}. Try adjusting your description.`;
}

export default GenerateSimulation;
