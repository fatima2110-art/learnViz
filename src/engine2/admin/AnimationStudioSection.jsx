// ============================================================================
// engine2 / admin / AnimationStudioSection.jsx
// ----------------------------------------------------------------------------
// Self-contained "Animations" section for the super_admin dashboard. Additive:
// it is mounted as one extra section at the bottom of AdminDashboard and brings
// its own card chrome — it does not touch any existing dashboard section.
//
// Flow: pick Class → Subject → Chapter → Topic → Generate (Gemini, via the
// engine2 generator) → Preview (the shared AnimPlayer2 renderer) → Publish.
//
// Reuses (read-only): the admin content queries and the engine2 schema,
// renderer, generator hook, and animations data layer. Touches no old-engine
// code, no existing tables.
// ============================================================================

import { useEffect, useState } from 'react';
import {
  Clapperboard,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Eye,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { getAllSubjects, getAllChapters, getAllTopics } from '@/lib/queries/admin';
import { useGenerateAnimation } from '@/engine2/generator/useGenerateAnimation';
import { listAnimationsByTopic, publishAnimation } from '@/engine2/data/animationsApi';
import { validateAnimSpec } from '@/engine2/schema/animSpec.schema';
import { AnimPlayer2 } from '@/engine2/renderer/AnimPlayer2';
import { useLanguage } from '@/i18n/LanguageProvider';
import { toast } from '@/store/toastStore';

const SELECT_CLASS =
  'w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink ' +
  'focus:outline-none focus:ring-2 focus:ring-accent/40 disabled:opacity-50';

function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function StatusBadge({ status }) {
  const published = status === 'published';
  return (
    <span
      className={
        'text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ' +
        (published
          ? 'bg-premium/10 text-premium'
          : 'bg-ink/5 text-ink-muted')
      }
    >
      {status}
    </span>
  );
}

export default function AnimationStudioSection() {
  const [open, setOpen] = useState(false);
  const { language, setLanguage } = useLanguage();

  // Cascade data
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);

  // Cascade selection
  const [classLevel, setClassLevel] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [topicId, setTopicId] = useState('');

  // Animations for the chosen topic
  const [rows, setRows] = useState([]);
  const [loadingRows, setLoadingRows] = useState(false);
  const [previewRowId, setPreviewRowId] = useState(null);
  const [publishingId, setPublishingId] = useState(null);

  const { generate, loading: generating, error: genError } = useGenerateAnimation();

  // Load subjects once the section is first opened.
  useEffect(() => {
    if (!open || subjects.length) return;
    getAllSubjects().then(({ data, error }) => {
      if (error) toast.error(error.message);
      else setSubjects(data ?? []);
    });
  }, [open, subjects.length]);

  // Subject → chapters
  useEffect(() => {
    if (!subjectId) {
      setChapters([]);
      return;
    }
    getAllChapters(subjectId).then(({ data, error }) => {
      if (error) toast.error(error.message);
      else setChapters(data ?? []);
    });
  }, [subjectId]);

  // Chapter → topics
  useEffect(() => {
    if (!chapterId) {
      setTopics([]);
      return;
    }
    getAllTopics(chapterId).then(({ data, error }) => {
      if (error) toast.error(error.message);
      else setTopics(data ?? []);
    });
  }, [chapterId]);

  // Topic → animations list
  useEffect(() => {
    if (!topicId) {
      setRows([]);
      setPreviewRowId(null);
      return;
    }
    loadRows(topicId);
    setPreviewRowId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId]);

  async function loadRows(tid) {
    setLoadingRows(true);
    const { data, error } = await listAnimationsByTopic(tid);
    setLoadingRows(false);
    if (error) {
      toast.error(error.message);
      setRows([]);
      return;
    }
    setRows(data ?? []);
  }

  const classLevels = [...new Set(subjects.map((s) => s.class_level))].sort(
    (a, b) => a - b,
  );
  const subjectsForClass = subjects.filter((s) => s.class_level === Number(classLevel));

  function onClassChange(v) {
    setClassLevel(v);
    setSubjectId('');
    setChapterId('');
    setTopicId('');
  }
  function onSubjectChange(v) {
    setSubjectId(v);
    setChapterId('');
    setTopicId('');
  }
  function onChapterChange(v) {
    setChapterId(v);
    setTopicId('');
  }

  async function handleGenerate() {
    if (!topicId) return;
    const res = await generate(topicId);
    if (res?.error) {
      toast.error(`Generation failed (${res.stage}): ${res.error}`);
      console.error('[AnimationStudio] generate failed:', res);
      return;
    }
    toast.success(res.retried ? 'Generated (after 1 retry)' : 'Animation generated');
    await loadRows(topicId);
    if (res.data?.id) setPreviewRowId(res.data.id);
  }

  async function handlePublish(rowId) {
    setPublishingId(rowId);
    const { error } = await publishAnimation(rowId, topicId);
    setPublishingId(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success('Published');
    await loadRows(topicId);
  }

  const previewRow = rows.find((r) => r.id === previewRowId) ?? null;
  const previewResult = previewRow ? validateAnimSpec(previewRow.spec) : null;

  // ── Card chrome (matches the dashboard's white-card look) ──────────────────
  return (
    <div
      style={{
        background: 'white',
        border: '1.5px solid #EDEDF5',
        borderRadius: '16px',
        overflow: 'hidden',
      }}
    >
      {/* Header / toggle */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          width: '100%',
          padding: '14px 20px',
          borderBottom: open ? '1.5px solid #EDEDF5' : 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          background: 'transparent',
          cursor: 'pointer',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Clapperboard size={18} color="#7B5EA7" />
          <span style={{ fontWeight: 700, fontSize: '15px', color: '#2D2B55', letterSpacing: '-0.01em' }}>
            Animations
          </span>
          <span
            className="text-[10px] font-bold uppercase tracking-wider text-accent bg-accent/10 px-1.5 py-0.5 rounded"
          >
            engine2
          </span>
        </span>
        {open ? (
          <ChevronDown size={18} color="#9CA3AF" />
        ) : (
          <ChevronRight size={18} color="#9CA3AF" />
        )}
      </button>

      {open && (
        <div className="p-5 space-y-5">
          {/* Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1">Class</label>
              <select
                className={SELECT_CLASS}
                value={classLevel}
                onChange={(e) => onClassChange(e.target.value)}
              >
                <option value="">Select class…</option>
                {classLevels.map((c) => (
                  <option key={c} value={c}>
                    Class {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1">Subject</label>
              <select
                className={SELECT_CLASS}
                value={subjectId}
                onChange={(e) => onSubjectChange(e.target.value)}
                disabled={!classLevel}
              >
                <option value="">Select subject…</option>
                {subjectsForClass.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1">Chapter</label>
              <select
                className={SELECT_CLASS}
                value={chapterId}
                onChange={(e) => onChapterChange(e.target.value)}
                disabled={!subjectId}
              >
                <option value="">Select chapter…</option>
                {chapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1">Topic</label>
              <select
                className={SELECT_CLASS}
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                disabled={!chapterId}
              >
                <option value="">Select topic…</option>
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Generate */}
          {topicId && (
            <div className="flex items-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={handleGenerate}
                disabled={generating}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent/90 disabled:opacity-60"
              >
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Generating…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" /> Generate animation
                  </>
                )}
              </button>
              <span className="text-xs text-ink-muted">
                Reads the topic content and asks Gemini for a spec, validates it, and stores a draft.
              </span>
            </div>
          )}

          {genError && (
            <div className="rounded-xl border border-accent-warm/40 bg-accent-warm/5 p-3">
              <p className="text-xs font-semibold text-ink">
                Last generation failed ({genError.stage})
              </p>
              <pre className="mt-1 max-h-40 overflow-auto text-[11px] text-ink-muted">
                {JSON.stringify(genError.detail ?? genError.error, null, 2)}
              </pre>
            </div>
          )}

          {/* Animations list */}
          {topicId && (
            <div>
              <p className="text-xs font-semibold text-ink-muted uppercase tracking-wide mb-2">
                Generated animations
              </p>
              {loadingRows ? (
                <p className="text-sm text-ink-muted py-4">Loading…</p>
              ) : rows.length === 0 ? (
                <p className="text-sm text-ink-muted py-4">
                  None yet — click “Generate animation”.
                </p>
              ) : (
                <ul className="space-y-2">
                  {rows.map((r) => {
                    const steps = Array.isArray(r.spec?.steps) ? r.spec.steps.length : '—';
                    const els = Array.isArray(r.spec?.elements) ? r.spec.elements.length : '—';
                    return (
                      <li
                        key={r.id}
                        className="flex items-center gap-3 flex-wrap rounded-xl border border-border bg-canvas px-3 py-2"
                      >
                        <StatusBadge status={r.status} />
                        <span className="text-xs text-ink-muted">
                          {r.model} · {steps} steps · {els} elements · {fmtDate(r.created_at)}
                        </span>
                        <div className="ml-auto flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPreviewRowId(r.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface"
                          >
                            <Eye className="h-3.5 w-3.5" /> Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePublish(r.id)}
                            disabled={publishingId === r.id || r.status === 'published'}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-premium px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-premium/90 disabled:opacity-50"
                          >
                            {publishingId === r.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            {r.status === 'published' ? 'Published' : 'Publish'}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {/* Preview */}
          {previewRow && (
            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <p className="text-xs font-semibold text-ink-muted uppercase tracking-wide">
                  Preview
                </p>
                <div className="flex shrink-0 overflow-hidden rounded-xl border border-border">
                  {['en', 'ur'].map((lng) => (
                    <button
                      key={lng}
                      type="button"
                      onClick={() => setLanguage(lng)}
                      className={
                        'px-3 py-1 text-xs font-medium transition-colors ' +
                        (language === lng
                          ? 'bg-accent text-white'
                          : 'bg-surface text-ink-muted hover:text-ink')
                      }
                    >
                      {lng === 'en' ? 'EN' : 'اردو'}
                    </button>
                  ))}
                </div>
              </div>
              {previewResult?.valid ? (
                <AnimPlayer2 key={previewRow.id} spec={previewResult.data} />
              ) : (
                <div className="rounded-xl border border-accent-warm/40 bg-accent-warm/5 p-3">
                  <p className="text-xs font-semibold text-ink">Spec failed validation</p>
                  <pre className="mt-1 max-h-40 overflow-auto text-[11px] text-ink-muted">
                    {JSON.stringify(previewResult?.errors, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
