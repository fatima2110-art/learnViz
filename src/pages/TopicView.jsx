import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import {
  ArrowLeft,
  ChevronRight,
  CheckCircle2,
  Lock,
  Sparkles,
  AlertCircle,
  Lightbulb,
} from 'lucide-react';
import { useTopic, useRelatedTopics, useTopicProgress } from '@/hooks/useTopics';
import { useAccess } from '@/hooks/useAccess';
import { useAuthStore } from '@/store/authStore';
import { markTopicWatched, markTopicRead } from '@/lib/queries/progress';
import { logEvent } from '@/lib/analytics';
import { toast } from '@/store/toastStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { Tabs } from '@/components/ui/Tabs';
import { TopicCard, TopicCardSkeleton } from '@/components/content/TopicCard';
import { getSubjectKey } from '@/components/content/SubjectCard';
import { AnimationPlayer } from '@/components/animation/AnimationPlayer';


function Breadcrumb({ subject, chapter, topicTitle }) {
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm text-stone-500">
      {subject && (
        <Link
          to={`/subject/${subject.id}`}
          className="hover:text-stone-900 transition-colors truncate max-w-[10rem]"
        >
          {subject.name}
        </Link>
      )}
      {subject && <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
      {chapter && (
        <Link
          to={`/chapter/${chapter.id}`}
          className="hover:text-stone-900 transition-colors truncate max-w-[10rem]"
        >
          {chapter.title}
        </Link>
      )}
      <ChevronRight className="h-3.5 w-3.5 shrink-0" />
      <span className="text-stone-900 truncate">{topicTitle}</span>
    </nav>
  );
}

function SectionLabel({ children }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-widest text-stone-400">{children}</p>
  );
}

function FormulaBox({ formula }) {
  // animation_json.formula = { expression: string, symbols?: [{sym, meaning}] }
  if (!formula || typeof formula !== 'object' || !formula.expression) return null;
  return (
    <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
      <SectionLabel>🧮 Formula</SectionLabel>
      <div className="mt-3 inline-block rounded-lg bg-amber-900 px-3 py-1.5 font-mono text-lg font-bold text-amber-50">
        {formula.expression}
      </div>
      {Array.isArray(formula.symbols) && formula.symbols.length > 0 && (
        <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
          {formula.symbols.map((s, i) => (
            <div key={i} className="flex items-start gap-2">
              <dt className="shrink-0 font-mono text-sm font-bold text-amber-800">
                {s.sym}
              </dt>
              <dd className="text-sm text-amber-900/80 leading-snug">{s.meaning}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

function RealLifeCallout({ text }) {
  if (!text) return null;
  return (
    <section className="rounded-r-xl border-l-4 border-green-500 bg-green-50 px-5 py-4">
      <div className="flex items-start gap-3">
        <Lightbulb className="h-5 w-5 shrink-0 text-green-600 mt-0.5" />
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-green-700">🌍 Real-life example</p>
          <p className="mt-1 text-sm text-green-900 leading-relaxed">{text}</p>
        </div>
      </div>
    </section>
  );
}

function KeyPointsGrid({ points }) {
  if (!Array.isArray(points) || points.length === 0) return null;
  return (
    <section>
      <SectionLabel>⭐ Key Points — Quick Recall</SectionLabel>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {points.map((p, i) => (
          <div
            key={i}
            className="flex gap-3 rounded-xl border border-stone-200 border-l-4 border-l-violet-400 bg-white p-4 shadow-sm"
          >
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
              {i + 1}
            </span>
            <span className="text-sm text-stone-700 leading-snug">{p}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function LockedAnimationCard() {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
        <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-stone-100 text-stone-400 shadow-sm">
          <Lock className="h-9 w-9" />
        </span>
        <p className="font-display text-xl font-semibold tracking-tight text-stone-900">Premium animation</p>
        <p className="text-sm text-stone-500">Upgrade to unlock this animation.</p>
        <Link to="/pricing" className="mt-2">
          <Button variant="primary" size="sm">
            <Sparkles className="h-4 w-4" /> Upgrade Now
          </Button>
        </Link>
      </div>
    </div>
  );
}

function PaywallCard() {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
        <Lock className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight text-stone-900">
        This is a Premium topic
      </h3>
      <p className="mt-2 text-base text-stone-500">
        Upgrade to unlock all topics, animations, and Urdu explanations.
      </p>
      <Link to="/pricing" className="mt-5 inline-block">
        <Button variant="primary" size="md">
          <Sparkles className="h-4 w-4" /> Upgrade Now
        </Button>
      </Link>
    </div>
  );
}

function MarkdownBody({ children, urdu = false }) {
  return (
    <div
      className={`prose prose-stone max-w-none prose-headings:font-display prose-headings:tracking-tight prose-headings:text-stone-900 prose-p:text-stone-700 prose-p:leading-relaxed prose-li:text-stone-700 prose-strong:text-stone-900 ${
        urdu ? 'font-urdu prose-headings:font-urdu' : ''
      }`}
      dir={urdu ? 'rtl' : 'ltr'}
    >
      <ReactMarkdown>{children ?? ''}</ReactMarkdown>
    </div>
  );
}

function PrevNextNav({ chapterId, currentTopicId, currentOrderIndex }) {
  const { topics } = useRelatedTopics(chapterId, currentTopicId, 100);
  if (!Array.isArray(topics) || topics.length === 0) return null;
  const sorted = [...topics].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
  const prev = [...sorted].reverse().find((t) => (t.order_index ?? 0) < currentOrderIndex);
  const next = sorted.find((t) => (t.order_index ?? 0) > currentOrderIndex);
  return (
    <nav className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-stretch sm:justify-between">
      {prev ? (
        <Link
          to={`/topic/${prev.id}`}
          className="group flex-1 rounded-xl border border-stone-200 bg-white p-4 transition hover:border-stone-300 hover:shadow-md"
        >
          <span className="flex items-center gap-1 text-xs font-medium text-stone-400">
            <ArrowLeft className="h-3 w-3" /> Previous
          </span>
          <p className="mt-1 truncate text-sm font-semibold text-stone-900">{prev.title}</p>
        </Link>
      ) : (
        <div className="flex-1" />
      )}
      {next ? (
        <Link
          to={`/topic/${next.id}`}
          className="group flex-1 rounded-xl border border-stone-200 bg-white p-4 text-right transition hover:border-stone-300 hover:shadow-md"
        >
          <span className="flex items-center justify-end gap-1 text-xs font-medium text-stone-400">
            Next <ChevronRight className="h-3 w-3" />
          </span>
          <p className="mt-1 truncate text-sm font-semibold text-stone-900">{next.title}</p>
        </Link>
      ) : (
        <div className="flex-1" />
      )}
    </nav>
  );
}

function ExplanationPanel({ topic, canView, onRead }) {
  const bottomRef = useRef(null);
  const firedRef = useRef(false);

  // Reset fired flag when topic changes
  useEffect(() => {
    firedRef.current = false;
  }, [topic.id]);

  // IntersectionObserver: fire onRead when the bottom sentinel enters the viewport
  useEffect(() => {
    if (!onRead || !canView) return undefined;
    const el = bottomRef.current;
    if (!el) return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !firedRef.current) {
          firedRef.current = true;
          onRead();
        }
      },
      { threshold: 0.5 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [onRead, canView]);

  if (topic.is_premium && !canView) {
    return <PaywallCard />;
  }

  // If an Urdu translation exists, expose a small tab toggle; otherwise just render the markdown.
  const hasUrdu = !!topic.explanation_ur;
  const tabs = hasUrdu
    ? [
        {
          id: 'explanation',
          label: 'English',
          content: <MarkdownBody>{topic.explanation}</MarkdownBody>,
        },
        {
          id: 'urdu',
          label: 'اردو',
          content: <MarkdownBody urdu>{topic.explanation_ur}</MarkdownBody>,
        },
      ]
    : null;

  return (
    <>
      {tabs ? <Tabs tabs={tabs} /> : <MarkdownBody>{topic.explanation}</MarkdownBody>}
      {/* Sentinel: becomes visible when user scrolls to bottom of the panel */}
      <div ref={bottomRef} aria-hidden="true" className="h-px" />
    </>
  );
}

function RelatedTopicsRail({ chapterId, currentTopicId, subjectName, canViewFn }) {
  const { topics, loading } = useRelatedTopics(chapterId, currentTopicId, 4);

  if (!loading && topics.length === 0) return null;

  return (
    <section className="mx-auto max-w-4xl mt-16">
      <h2 className="mb-4 font-display text-xl font-semibold tracking-tight text-ink">
        More from this chapter
      </h2>
      <div className="-mx-2 flex gap-4 overflow-x-auto px-2 pb-2 [scroll-snap-type:x_mandatory]">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="w-[280px] shrink-0 [scroll-snap-align:start]"
              >
                <TopicCardSkeleton />
              </div>
            ))
          : topics.map((t) => (
              <div
                key={t.id}
                className="w-[280px] shrink-0 [scroll-snap-align:start]"
              >
                <TopicCard
                  topic={t}
                  subjectName={subjectName}
                  canView={canViewFn(t)}
                />
              </div>
            ))}
      </div>
    </section>
  );
}

function TopicViewInner({ topic }) {
  const navigate = useNavigate();
  const userId = useAuthStore((s) => s.user?.id);
  const { canView } = useAccess();
  const { progress, refresh: refreshProgress } = useTopicProgress(userId, topic.id);
  const [marking, setMarking] = useState(false);

  const subject = topic.chapter?.subject ?? null;
  const chapter = topic.chapter ?? null;
  const subjectKey = getSubjectKey(subject?.name);
  const allowed = canView(topic);
  const completed = progress?.watched === true;

  // Fire topic_opened analytics on mount
  useEffect(() => {
    logEvent('topic_opened', { topic_id: topic.id });
  }, [topic.id]);

  async function handleMarkComplete() {
    if (!userId) return;
    setMarking(true);
    const { error } = await markTopicWatched(userId, topic.id);
    setMarking(false);
    if (error) {
      toast.error("Couldn't save progress. Please try again.");
      return;
    }
    logEvent('animation_completed', { topic_id: topic.id });
    toast.success('Marked as complete');
    refreshProgress();
  }

  const handleRead = useCallback(async () => {
    if (!userId || progress?.read) return;
    await markTopicRead(userId, topic.id);
  }, [userId, topic.id, progress?.read]);

  function handleBack() {
    if (chapter) navigate(`/chapter/${chapter.id}`);
    else navigate(-1);
  }

  const hasAnimation = !!topic.animation_json?.type && Array.isArray(topic.animation_json?.steps) && topic.animation_json.steps.length > 0;
  const hasFormula = !!topic.animation_json?.formula?.expression;

  return (
    <div className="-mx-6 -my-8 bg-stone-50 min-h-[calc(100vh-4rem)]">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-4xl px-6 py-8 space-y-6"
      >
        {/* ① Header — breadcrumb / back / title / badges / mark complete */}
        <header className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm text-stone-500 hover:text-stone-900 hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <div className="hidden sm:block min-w-0 flex-1">
              <Breadcrumb subject={subject} chapter={chapter} topicTitle={topic.title} />
            </div>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 leading-tight">
                {topic.title}
              </h1>
              {topic.title_ur && (
                <p className="mt-1 font-urdu text-lg text-stone-500" dir="rtl">
                  {topic.title_ur}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {subject && (
                  <span className={`subject-${subjectKey} inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold`}>
                    {subject.name}
                  </span>
                )}
                {hasAnimation && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 border border-rose-200">
                    🎬 Animated Reaction
                  </span>
                )}
                {topic.is_premium && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 border border-amber-200">
                    <Sparkles className="h-3 w-3" /> Premium
                  </span>
                )}
              </div>
            </div>

            <div className="shrink-0">
              {!allowed ? null : completed ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold text-green-700 border border-green-200">
                  <CheckCircle2 className="h-4 w-4" />
                  Completed
                </span>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleMarkComplete}
                  disabled={marking}
                >
                  {marking ? (
                    <Spinner size="sm" className="border-white/30 border-t-white" />
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Mark as Completed
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </header>

        {/* ② Explanation card */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <SectionLabel>📖 Explanation</SectionLabel>
          <div className="mt-3">
            <ExplanationPanel topic={topic} canView={allowed} onRead={handleRead} />
          </div>
        </section>

        {/* ③ Formula card (chemistry topics only when formula is set) */}
        {allowed && <FormulaBox formula={topic.animation_json?.formula} />}

        {/* ④ Animated reaction */}
        {(hasAnimation || !allowed) && (
          <section className="space-y-3">
            <SectionLabel>🎬 Animated Reaction</SectionLabel>
            {allowed ? (
              <AnimationPlayer
                animationJson={topic.animation_json}
                onComplete={handleMarkComplete}
                onStart={() => logEvent('animation_started', { topic_id: topic.id })}
                onReplay={() => logEvent('animation_replayed', { topic_id: topic.id })}
              />
            ) : (
              <LockedAnimationCard />
            )}
          </section>
        )}

        {/* ⑤ Real-life example callout */}
        {allowed && <RealLifeCallout text={topic.animation_json?.real_life_example} />}

        {/* ⑥ Key points cards */}
        {allowed && <KeyPointsGrid points={topic.animation_json?.key_points} />}

        {/* ⑦ Prev / Next navigation */}
        {chapter && (
          <PrevNextNav
            chapterId={chapter.id}
            currentTopicId={topic.id}
            currentOrderIndex={topic.order_index ?? 0}
          />
        )}
      </motion.div>
    </div>
  );
}

export default function TopicView() {
  const { id } = useParams();
  const { topic, loading, error } = useTopic(id);

  if (loading) {
    return (
      <div className="-mx-6 -my-8 bg-stone-50 min-h-[calc(100vh-4rem)]">
        <div className="mx-auto max-w-4xl px-6 py-8 animate-pulse space-y-6">
          <div className="h-4 w-1/3 rounded bg-stone-200" />
          <div className="space-y-3">
            <div className="h-8 w-3/4 rounded bg-stone-200" />
            <div className="h-4 w-1/4 rounded bg-stone-200" />
          </div>
          <div className="h-40 w-full rounded-2xl bg-stone-200" />
          <div className="aspect-video w-full rounded-2xl bg-stone-200" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="h-20 rounded-xl bg-stone-200" />
            <div className="h-20 rounded-xl bg-stone-200" />
            <div className="h-20 rounded-xl bg-stone-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !topic) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center shadow-sm">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-xl font-semibold tracking-tight text-stone-900">
          Topic not found
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
          This topic may have been removed or the link is incorrect.
        </p>
        <Link to="/dashboard" className="mt-6 inline-block">
          <Button variant="secondary" size="sm">
            Back to dashboard
          </Button>
        </Link>
      </div>
    );
  }

  return <TopicViewInner topic={topic} />;
}
