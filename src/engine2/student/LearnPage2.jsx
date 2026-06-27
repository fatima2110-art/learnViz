// ============================================================================
// engine2 / student / LearnPage2.jsx
// ----------------------------------------------------------------------------
// NEW, separate student route: /learn/:topicId — additive, coexists with the
// existing /topic/:id page (which is left untouched).
//
// CHECKPOINT scope: renders the hardcoded sampleSpec so the Schema + Renderer
// can be reviewed visually. Once the generator/storage are built, this page
// will fetch the published spec for :topicId instead of using the sample.
//
// ── TEMPORARY (remove later) ────────────────────────────────────────────────
// To visually verify a real Gemini-generated spec BEFORE the admin UI exists,
// this page now also supports rendering a STORED spec from the `animations`
// table:
//   • /learn/test                → hardcoded sample (unchanged behaviour)
//   • /learn/<real-topic-UUID>   → fetches the most recent stored spec for that
//                                  topic and renders it
// Drafts are only readable by super_admin (RLS), so be signed in as super_admin
// in this tab to preview a draft. Everything inside the "TEMP" markers can be
// deleted to restore the pure sample-only behaviour.
// ============================================================================

import { useEffect, useState } from 'react'; // TEMP: useEffect/useState for fetch
import { useParams } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageProvider';
import { AnimPlayer2 } from '@/engine2/renderer/AnimPlayer2';
import { validateAnimSpec } from '@/engine2/schema/animSpec.schema';
import { sampleSpec } from '@/engine2/data/sampleSpec';
import { listAnimationsByTopic } from '@/engine2/data/animationsApi'; // TEMP

// TEMP: a real topic id is a UUID; anything else (e.g. "test") uses the sample.
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function LearnPage2() {
  const { topicId } = useParams();
  const { language, setLanguage } = useLanguage();

  // ── TEMP: fetch a stored spec when the URL holds a real topic UUID ─────────
  const isTopicId = UUID_RE.test(topicId ?? '');
  const [fetched, setFetched] = useState(null); // { spec, status, model } | null
  const [loading, setLoading] = useState(isTopicId);
  const [fetchError, setFetchError] = useState(null);

  useEffect(() => {
    if (!isTopicId) return undefined;
    let alive = true;
    setLoading(true);
    setFetchError(null);
    setFetched(null);
    listAnimationsByTopic(topicId).then(({ data, error }) => {
      if (!alive) return;
      if (error) {
        setFetchError(error.message);
      } else if (!data || data.length === 0) {
        setFetchError(
          'No stored animation found for this topic. Generate one first ' +
            '(and be signed in as super_admin to see drafts).',
        );
      } else {
        setFetched({ spec: data[0].spec, status: data[0].status, model: data[0].model });
      }
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [topicId, isTopicId]);

  if (isTopicId && loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <p className="text-sm text-ink-muted">Loading stored animation…</p>
      </div>
    );
  }

  if (isTopicId && fetchError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-accent-warm/40 bg-accent-warm/5 p-5">
          <h1 className="font-display text-lg font-semibold text-ink">
            Couldn’t load a stored animation
          </h1>
          <p className="mt-2 text-sm text-ink-muted">{fetchError}</p>
          <p className="mt-3 text-xs text-ink-muted">topic: {topicId}</p>
        </div>
      </div>
    );
  }

  // ── Source selection: stored spec (TEMP) or the hardcoded sample ───────────
  const rawSpec = isTopicId ? fetched?.spec : sampleSpec; // TEMP: stored vs sample
  const isHtml = rawSpec && (rawSpec.type === 'html_css_js' || rawSpec.html !== undefined);
  
  let spec = null;
  let validationError = null;

  if (isHtml) {
    spec = rawSpec;
  } else {
    const result = validateAnimSpec(rawSpec);
    if (!result.valid) {
      validationError = result.errors;
    } else {
      spec = result.data;
    }
  }

  if (validationError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-accent-warm/40 bg-accent-warm/5 p-5">
          <h1 className="font-display text-lg font-semibold text-ink">
            Spec failed validation
          </h1>
          <pre className="mt-3 overflow-auto rounded-lg bg-ink/5 p-3 text-xs text-ink">
            {JSON.stringify(validationError, null, 2)}
          </pre>
        </div>
      </div>
    );
  }

  const title = spec.meta?.title?.[language] ?? spec.meta?.title?.en ?? 'Animation';

  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-accent">
              {/* TEMP: label shows whether this is the sample or a stored spec */}
              {isTopicId
                ? `engine2 preview · stored ${fetched?.status ?? ''} · ${fetched?.model ?? ''}`
                : 'engine2 preview · sample'}
            </p>
            <h1
              dir={language === 'ur' ? 'rtl' : 'ltr'}
              className={
                language === 'ur'
                  ? 'font-urdu text-2xl text-ink'
                  : 'font-display text-2xl font-semibold tracking-tight text-ink'
              }
            >
              {title}
            </h1>
            <p className="mt-1 text-xs text-ink-muted">topic: {topicId}</p>
          </div>

          {/* EN/UR toggle — checkpoint convenience for testing bilingual narration */}
          <div className="flex shrink-0 overflow-hidden rounded-xl border border-border">
            {['en', 'ur'].map((lng) => (
              <button
                key={lng}
                type="button"
                onClick={() => setLanguage(lng)}
                className={
                  'px-3 py-1.5 text-sm font-medium transition-colors ' +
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

        <AnimPlayer2 spec={spec} />

        <p className="mt-4 text-center text-xs text-ink-muted">
          {/* TEMP note */}
          {isTopicId
            ? 'Temporary preview of a stored spec from the animations table.'
            : 'Checkpoint preview — hardcoded sample. Generator & storage come next.'}
        </p>
      </div>
    </div>
  );
}
