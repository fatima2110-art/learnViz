// ============================================================================
// components/admin/GenerateSimulation.jsx
// ----------------------------------------------------------------------------
// Admin "AI Simulation Generator" (reuses the /admin/simulations/new slot).
// Two-panel layout: left = controls, main = big live preview. An admin picks a
// class/subject/topic, generates a self-contained Canvas simulation via the
// generate-simulation Edge Function, previews it live (rendered EXACTLY as
// produced), iterates with an Update instruction, and saves the HTML into the
// existing `simulations` table.
//
// Generator state lives in a persistent Zustand store (useSimGeneratorStore), so
// the form and the generated (unsaved) HTML survive navigation — nothing resets
// or regenerates on mount. This feature never touches any lesson/guide content.
// ============================================================================

import { useEffect, useRef, useState } from 'react';
import { Sparkles, Save, Loader2, ImagePlus, RefreshCw, Code2, ExternalLink, FilePlus2, Pencil, Copy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { SimulationFrame } from '@/components/simulation/SimulationFrame';
import { generateSimulationPayload, suggestRequirements, saveSimulation } from '@/lib/simulations/simulationsApi';
import { getAllSubjects, getAllChapters, getAllTopics } from '@/lib/queries/admin';
import { useSimGeneratorStore } from '@/store/simGeneratorStore';

const SELECT = 'w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 disabled:opacity-50';

// The Edge Function embeds a `<div id="visiolab-description">` inside the
// returned HTML (see generate-simulation/index.ts). We pull it out here so
// the iframe only ever renders the simulation itself, and the description
// text is kept as its own value — used for the `description` DB column,
// never re-inserted into student-facing markup.
function extractDescription(html) {
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const descEl = doc.getElementById('visiolab-description');
    let description = '';
    if (descEl) {
      description = descEl.innerHTML;
      descEl.remove();
    }
    return { html: doc.documentElement.outerHTML, description };
  } catch {
    return { html, description: '' };
  }
}

export function GenerateSimulation() {
  // Persistent generator state (survives navigation).
  const s = useSimGeneratorStore();
  const {
    classLevel, subjectId, chapterId, topicId,
    details, customPrompt, imageBase64, imageName, modelUrl, llmModel,
    generatedHtml, baselineHtml, generatedDescription, baselineDescription,
    savedId, loadedTopicLabel, set, reset,
  } = s;

  // Transient UI state (fine to reset on unmount).
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);
  const [updateInstruction, setUpdateInstruction] = useState('');
  const [updateTarget, setUpdateTarget] = useState('both'); // 'both' | 'simulation' | 'description'
  const [phase, setPhase] = useState('idle'); // idle|suggesting|generating|updating|saving
  const [banner, setBanner] = useState(null); // {kind,text}
  const [showCode, setShowCode] = useState(false);
  const fileRef = useRef(null);
  const busy = phase !== 'idle';

  // Dropdown option lists — refetched on mount (does NOT clear the preview).
  useEffect(() => { getAllSubjects().then(({ data }) => data && setSubjects(data)); }, []);
  useEffect(() => {
    if (!subjectId) { setChapters([]); return; }
    getAllChapters(subjectId).then(({ data }) => setChapters(data || []));
  }, [subjectId]);
  useEffect(() => {
    if (!chapterId) { setTopics([]); return; }
    getAllTopics(chapterId).then(({ data }) => setTopics(data || []));
  }, [chapterId]);

  const classLevels = [...new Set(subjects.map((x) => x.class_level))].sort((a, b) => a - b);
  const subjectsForClass = subjects.filter((x) => x.class_level === Number(classLevel));
  const subjectName = subjects.find((x) => x.id === subjectId)?.name || '';
  const topicTitle = topics.find((x) => x.id === topicId)?.title || '';
  const className = classLevel ? `Class ${classLevel}` : '';

  function onClassChange(v) { set({ classLevel: v, subjectId: '', chapterId: '', topicId: '' }); }
  function onSubjectChange(v) { set({ subjectId: v, chapterId: '', topicId: '' }); }
  function onChapterChange(v) { set({ chapterId: v, topicId: '' }); }

  // Selecting a topic no longer reads its DB lesson content into `details`.
  // `details` is now filled either by the admin typing, or by AI suggestions
  // (see handleGenerateSuggestions below) — never fetched from the database.
  function handlePickTopic(id) {
    set({ topicId: id });
  }

  function onImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) { set({ imageBase64: null, imageName: '' }); return; }
    const reader = new FileReader();
    reader.onload = () => set({ imageBase64: reader.result, imageName: file.name });
    reader.readAsDataURL(file);
  }
  function clearImage() {
    set({ imageBase64: null, imageName: '' });
    if (fileRef.current) fileRef.current.value = '';
  }

  // AI-generates the `details` text from the topic title (+ optional image /
  // whatever's already typed). Purely a generation-input helper — the result
  // is never saved to the DB and never shown on the student topic page.
  async function handleGenerateSuggestions() {
    if (!topicId) { setBanner({ kind: 'error', text: 'Pick a class, subject and topic first.' }); return; }
    setBanner(null);
    setPhase('suggesting');
    const res = await suggestRequirements({
      subject: subjectName, className, topic: topicTitle, existingDetails: details, imageBase64,
    });
    setPhase('idle');
    if (res.error) { setBanner({ kind: 'error', text: friendlyErr(res) }); return; }
    set({ details: res.suggestions });
    setBanner({ kind: 'success', text: 'AI-suggested details filled in — review before generating.' });
  }

  async function handleGenerate() {
    if (!topicId) { setBanner({ kind: 'error', text: 'Pick a class, subject and topic first.' }); return; }
    setBanner(null);
    setPhase('generating');
    const res = await generateSimulationPayload({
      subject: subjectName, className, topic: topicTitle, details, customPrompt, imageBase64, modelUrl, llmModel,
    });
    setPhase('idle');
    if (res.error) { setBanner({ kind: 'error', text: friendlyErr(res) }); return; }
    const { html, description } = extractDescription(res.code_payload);
    set({ generatedHtml: html, generatedDescription: description, baselineHtml: '', baselineDescription: '', savedId: null, loadedTopicLabel: '' });
    setBanner({ kind: 'success', text: 'Simulation generated. Preview it, refine, or save.' });
  }

  async function handleUpdate() {
    if (!generatedHtml || !updateInstruction.trim()) return;
    setBanner(null);
    setPhase('updating');
    const res = await generateSimulationPayload({
      subject: subjectName, className, topic: topicTitle,
      existingCode: generatedHtml, updateInstruction: updateInstruction.trim(), updateTarget, llmModel,
    });
    setPhase('idle');
    if (res.error) { setBanner({ kind: 'error', text: friendlyErr(res) }); return; }
    const { html, description } = extractDescription(res.code_payload);
    set({ generatedHtml: html, generatedDescription: description || generatedDescription });
    setUpdateInstruction('');
    setBanner({ kind: 'success', text: 'Update applied.' });
  }

  // Save (new) OR Republish (overwrite the loaded/last-saved row).
  async function handleSave() {
    if (!topicId || !generatedHtml) return;
    const isRepublish = !!savedId;
    setBanner(null);
    setPhase('saving');
    const { data, error } = await saveSimulation({
      id: savedId, topicId, subjectId, classLevel, codePayload: generatedHtml, description: generatedDescription,
    });
    setPhase('idle');
    if (error) { setBanner({ kind: 'error', text: `Couldn’t save: ${error.message}` }); return; }
    set({ savedId: data?.id ?? savedId, baselineHtml: generatedHtml, baselineDescription: generatedDescription, loadedTopicLabel: loadedTopicLabel || topicTitle });
    setBanner({
      kind: 'success',
      text: isRepublish ? `Republished “${topicTitle}”.` : `Saved to “${topicTitle}”. Students will see it on that topic.`,
    });
  }

  // Save the current simulation as a NEW row (leaves the original untouched) and
  // switch editing to the new copy.
  async function handleSaveAsNew() {
    if (!topicId || !generatedHtml) return;
    setBanner(null);
    setPhase('saving');
    const { data, error } = await saveSimulation({
      id: null, topicId, subjectId, classLevel, codePayload: generatedHtml, description: generatedDescription,
    });
    setPhase('idle');
    if (error) { setBanner({ kind: 'error', text: `Couldn’t save: ${error.message}` }); return; }
    set({ savedId: data?.id ?? null, baselineHtml: generatedHtml, baselineDescription: generatedDescription, loadedTopicLabel: topicTitle });
    setBanner({ kind: 'success', text: `Saved as a new simulation for “${topicTitle}”. You are now editing the copy.` });
  }

  function handleNew() {
    reset();
    setUpdateInstruction('');
    setUpdateTarget('both');
    setBanner(null);
    setShowCode(false);
    if (fileRef.current) fileRef.current.value = '';
  }

  function openInNewTab() {
    const blob = new Blob([generatedHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">AI Simulation Generator</h1>
          <p className="mt-1 text-sm text-ink-muted">Generate an interactive simulation for a topic, preview it live, refine it, and save.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={handleNew} disabled={busy}>
          <FilePlus2 className="h-4 w-4" /> Start new
        </Button>
      </div>

      {savedId && (
        <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/5 px-3 py-1 text-xs font-medium text-accent">
          <Pencil className="h-3.5 w-3.5" /> Editing saved simulation: {loadedTopicLabel || topicTitle || '—'}
        </div>
      )}

      {banner && (
        <div className={cn(
          'rounded-2xl border px-4 py-3 text-sm',
          banner.kind === 'success' ? 'border-premium/30 bg-premium/5 text-premium' : 'border-red-200 bg-red-50 text-red-700',
        )}>
          {banner.text}
        </div>
      )}

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* ── Left: controls ── */}
        <aside className="w-full space-y-4 lg:w-[380px] lg:shrink-0">
          <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-muted">Class</label>
                <select className={SELECT} value={classLevel} onChange={(e) => onClassChange(e.target.value)}>
                  <option value="">Class…</option>
                  {classLevels.map((c) => <option key={c} value={c}>Class {c}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-muted">Subject</label>
                <select className={SELECT} value={subjectId} disabled={!classLevel} onChange={(e) => onSubjectChange(e.target.value)}>
                  <option value="">Subject…</option>
                  {subjectsForClass.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-muted">Chapter</label>
                <select className={SELECT} value={chapterId} disabled={!subjectId} onChange={(e) => onChapterChange(e.target.value)}>
                  <option value="">Chapter…</option>
                  {chapters.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-ink-muted">Topic</label>
                <select className={SELECT} value={topicId} disabled={!chapterId} onChange={(e) => handlePickTopic(e.target.value)}>
                  <option value="">Topic…</option>
                  {topics.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
                </select>
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="block text-sm font-medium text-ink">Details <span className="font-normal text-ink-muted">(optional)</span></label>
                <button type="button" onClick={handleGenerateSuggestions} disabled={busy || !topicId}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent/80 disabled:opacity-50 disabled:cursor-not-allowed">
                  {phase === 'suggesting'
                    ? <><Loader2 className="h-3 w-3 animate-spin" /> Generating…</>
                    : <><Sparkles className="h-3 w-3" /> Auto-fill with AI</>}
                </button>
              </div>
              <textarea value={details} onChange={(e) => set({ details: e.target.value })} rows={5}
                placeholder="Extra requirements for the simulation — what to show and what students control."
                className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm" />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Custom prompt <span className="font-normal text-ink-muted">(optional)</span></label>
              <textarea value={customPrompt} onChange={(e) => set({ customPrompt: e.target.value })} rows={2}
                placeholder="Extra styling / behaviour instructions."
                className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm" />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Reference image <span className="font-normal text-ink-muted">(optional)</span></label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink-muted hover:border-accent/40">
                  <ImagePlus className="h-4 w-4" /> Choose
                  <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={onImageChange} />
                </label>
                {imageName && (
                  <span className="inline-flex items-center gap-2 text-xs text-ink-muted">
                    {imageName}
                    <button type="button" onClick={clearImage} className="text-red-500 hover:underline">remove</button>
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-ink">GLB Model URL <span className="font-normal text-ink-muted">(optional, for 3D simulation)</span></label>
              <input type="url" value={modelUrl} onChange={(e) => set({ modelUrl: e.target.value })}
                placeholder="https://.../model.glb"
                className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm" />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-ink">AI Model</label>
              <select className={SELECT} value={llmModel} onChange={(e) => set({ llmModel: e.target.value })}>
                <option value="">Qwen 3.7 Plus (default)</option>
                <option value="accounts/fireworks/models/glm-5p2">GLM 5.2</option>
                <option value="accounts/fireworks/routers/glm-5p2-fast">GLM 5.2 (fast)</option>
                <option value="accounts/fireworks/models/kimi-k2p7-code">Kimi K2.7 Code</option>
              </select>
              <p className="mt-1 text-xs text-ink-muted">Only applies while LLM_PROVIDER=fireworks. Update instructions reuse the same model as the last generation.</p>
            </div>

            <Button onClick={handleGenerate} disabled={busy || !topicId} size="lg" className="w-full">
              {phase === 'generating' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {phase === 'generating' ? 'Generating…' : 'Generate Simulation'}
            </Button>
          </section>

          {/* Update + Save (only after a simulation exists) */}
          {generatedHtml && (
            <section className="rounded-2xl border border-border bg-surface p-5 shadow-soft space-y-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Update instruction</label>
                <textarea value={updateInstruction} onChange={(e) => setUpdateInstruction(e.target.value)} rows={3}
                  placeholder='e.g. "make the bob larger and add a faint trail"'
                  className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm" />
                <div className="mt-2">
                  <label className="mb-1 block text-xs font-medium text-ink-muted">Update target</label>
                  <select className={SELECT} value={updateTarget} onChange={(e) => setUpdateTarget(e.target.value)}>
                    <option value="both">Both (simulation + description)</option>
                    <option value="simulation">Simulation only</option>
                    <option value="description">Description only</option>
                  </select>
                </div>
                <Button variant="secondary" size="sm" onClick={handleUpdate} disabled={busy || !updateInstruction.trim()} className="mt-2 w-full">
                  {phase === 'updating' ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                  Update Simulation
                </Button>
              </div>
              <div className="space-y-2 border-t border-border pt-3">
                <Button onClick={handleSave} disabled={busy || !topicId} size="lg" className="w-full">
                  {phase === 'saving' ? <Loader2 className="h-4 w-4 animate-spin" /> : savedId ? <RefreshCw className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                  {savedId ? 'Republish' : 'Save simulation'}
                </Button>
                {savedId && (
                  <Button variant="secondary" onClick={handleSaveAsNew} disabled={busy || !topicId} className="w-full">
                    <Copy className="h-4 w-4" /> Save as new
                  </Button>
                )}
              </div>
            </section>
          )}
        </aside>

        {/* ── Main: live preview ── */}
        <main className="min-w-0 flex-1">
          <div className="flex h-[76vh] min-h-[520px] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
            <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Preview</span>
              {generatedHtml && (
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setShowCode((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs text-ink-muted hover:bg-canvas">
                    <Code2 className="h-3.5 w-3.5" /> {showCode ? 'Hide code' : 'View code'}
                  </button>
                  <button type="button" onClick={openInNewTab}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs text-ink-muted hover:bg-canvas">
                    <ExternalLink className="h-3.5 w-3.5" /> Open in new tab
                  </button>
                </div>
              )}
            </div>
            <div className="relative flex-1">
              {generatedHtml ? (
                showCode ? (
                  <textarea readOnly value={generatedHtml} spellCheck={false}
                    className="h-full w-full resize-none bg-canvas p-3 font-mono text-[11px] leading-relaxed text-ink" />
                ) : (
                  <SimulationFrame key={generatedHtml.length} code={generatedHtml} title={topicTitle} fill />
                )
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-ink-muted">
                  <Sparkles className="h-8 w-8 text-accent/50" />
                  <p className="text-sm">Pick a topic and click <span className="font-semibold text-ink">Generate Simulation</span>.</p>
                  <p className="text-xs">The live simulation will run here.</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function friendlyErr(res) {
  if (res.error === 'not_signed_in') return 'Please sign in again as super_admin, then try.';
  if (res.error === 'forbidden' || res.error === 'unauthorized') return 'This action needs a super_admin account.';
  if (res.error === 'invoke_failed' || res.error === 'generation_failed') {
    return `The AI service isn’t reachable right now${res.detail ? ` — ${res.detail}` : ''}. Make sure the Edge Function is deployed.`;
  }
  return `Something went wrong${res.detail ? ` — ${res.detail}` : ''}. Try adjusting the details and generating again.`;
}

export default GenerateSimulation;