import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import {
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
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
import { Spinner } from '@/components/ui/Spinner';
import { Tabs } from '@/components/ui/Tabs';
import { getSubjectTheme } from '@/components/content/SubjectCard';
import { AnimationPlayer } from '@/components/animation/AnimationPlayer';

// Cycling colors for the key-points cards (rose, blue, green, purple, orange, teal).
const POINT_COLORS = [
  { border: 'border-l-rose-400', bg: 'bg-rose-50', badge: 'bg-rose-500' },
  { border: 'border-l-blue-400', bg: 'bg-blue-50', badge: 'bg-blue-500' },
  { border: 'border-l-emerald-400', bg: 'bg-emerald-50', badge: 'bg-emerald-500' },
  { border: 'border-l-purple-400', bg: 'bg-purple-50', badge: 'bg-purple-500' },
  { border: 'border-l-orange-400', bg: 'bg-orange-50', badge: 'bg-orange-500' },
  { border: 'border-l-teal-400', bg: 'bg-teal-50', badge: 'bg-teal-500' },
];

function Breadcrumb({ subject, chapter, topicTitle }) {
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm text-white/80">
      {subject && (
        <Link
          to={`/subject/${subject.id}`}
          className="hover:text-white transition-colors truncate max-w-[10rem]"
        >
          {subject.name}
        </Link>
      )}
      {subject && <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
      {chapter && (
        <Link
          to={`/chapter/${chapter.id}`}
          className="hover:text-white transition-colors truncate max-w-[10rem]"
        >
          {chapter.title}
        </Link>
      )}
      <ChevronRight className="h-3.5 w-3.5 shrink-0" />
      <span className="text-white font-medium truncate">{topicTitle}</span>
    </nav>
  );
}

function SectionLabel({ children, color = 'text-slate-500' }) {
  return (
    <p className={`text-xs font-bold uppercase tracking-widest ${color}`}>{children}</p>
  );
}

function FormulaBox({ formula }) {
  if (!formula || typeof formula !== 'object' || !formula.expression) return null;
  return (
    <section className="rounded-2xl bg-amber-50 border border-amber-200 p-6 shadow-card">
      <SectionLabel color="text-amber-700">🧮 Formula</SectionLabel>
      <div className="mt-4 inline-block rounded-xl bg-slate-800 px-6 py-3 font-mono text-xl font-bold text-white shadow-sm">
        {formula.expression}
      </div>
      {Array.isArray(formula.symbols) && formula.symbols.length > 0 && (
        <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
          {formula.symbols.map((s, i) => (
            <div key={i} className="flex items-start gap-2">
              <dt className="shrink-0 font-mono text-sm font-bold text-amber-800">
                {s.sym}
              </dt>
              <span className="text-amber-700">→</span>
              <dd className="text-sm text-amber-900/90 leading-snug">{s.meaning}</dd>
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
    <section className="rounded-r-2xl border-l-4 border-emerald-500 bg-emerald-50 px-5 py-4 shadow-card">
      <div className="flex items-start gap-3">
        <Lightbulb className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">🌍 Real-life example</p>
          <p className="mt-1 text-sm text-emerald-900 leading-relaxed">{text}</p>
        </div>
      </div>
    </section>
  );
}

function KeyPointsGrid({ points }) {
  if (!Array.isArray(points) || points.length === 0) return null;
  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <SectionLabel>⭐ Key points — Quick recall</SectionLabel>
        <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-100 px-1.5 text-[10px] font-bold text-amber-700">
          {points.length}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {points.map((p, i) => {
          const c = POINT_COLORS[i % POINT_COLORS.length];
          return (
            <div
              key={i}
              className={`flex gap-3 rounded-xl bg-white border-l-4 ${c.border} p-4 shadow-card`}
            >
              <span
                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${c.badge} text-xs font-bold text-white`}
              >
                {i + 1}
              </span>
              <span className="text-sm text-slate-700 leading-snug">{p}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function LockedAnimationCard() {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-white shadow-card">
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
        <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-amber-50 text-amber-600 shadow-sm">
          <Lock className="h-9 w-9" />
        </span>
        <p className="font-display text-xl font-bold tracking-tight text-slate-800">Premium animation</p>
        <p className="text-sm text-slate-500">Upgrade to unlock this animation.</p>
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
    <div className="rounded-2xl bg-white p-8 shadow-card">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
        <Lock className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-slate-800">
        This is a Premium topic
      </h3>
      <p className="mt-2 text-base text-slate-500">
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
      className={`prose prose-slate max-w-none prose-headings:font-display prose-headings:tracking-tight prose-headings:text-slate-800 prose-p:text-slate-700 prose-p:leading-8 prose-li:text-slate-700 prose-strong:text-slate-900 ${
        urdu ? 'font-urdu prose-headings:font-urdu' : ''
      }`}
      dir={urdu ? 'rtl' : 'ltr'}
    >
      <ReactMarkdown>{children ?? ''}</ReactMarkdown>
    </div>
  );
}

function ExplanationPanel({ topic, canView, onRead }) {
  const bottomRef = useRef(null);
  const firedRef = useRef(false);

  useEffect(() => {
    firedRef.current = false;
  }, [topic.id]);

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

  const hasUrdu = !!topic.explanation_ur;
  const tabs = hasUrdu
    ? [
        { id: 'explanation', label: 'English', content: <MarkdownBody>{topic.explanation}</MarkdownBody> },
        { id: 'urdu', label: 'اردو', content: <MarkdownBody urdu>{topic.explanation_ur}</MarkdownBody> },
      ]
    : null;

  return (
    <>
      {tabs ? <Tabs tabs={tabs} /> : <MarkdownBody>{topic.explanation}</MarkdownBody>}
      <div ref={bottomRef} aria-hidden="true" className="h-px" />
    </>
  );
}

function PrevNextNav({ chapterId, currentTopicId, currentOrderIndex }) {
  const { topics } = useRelatedTopics(chapterId, currentTopicId, 100);
  if (!Array.isArray(topics) || topics.length === 0) return null;
  const sorted = [...topics].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
  const prev = [...sorted].reverse().find((t) => (t.order_index ?? 0) < currentOrderIndex);
  const next = sorted.find((t) => (t.order_index ?? 0) > currentOrderIndex);
  return (
    <nav className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-stretch sm:justify-between">
      {prev ? (
        <Link
          to={`/topic/${prev.id}`}
          className="group flex flex-1 items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-hover"
        >
          <ChevronLeft className="h-5 w-5 shrink-0 text-slate-400 transition-colors group-hover:text-slate-700" />
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Previous</div>
            <div className="mt-0.5 truncate text-sm font-semibold text-slate-800">{prev.title}</div>
          </div>
        </Link>
      ) : (
        <div className="flex-1" />
      )}
      {next ? (
        <Link
          to={`/topic/${next.id}`}
          className="group flex flex-1 items-center justify-end gap-3 rounded-2xl bg-white px-5 py-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-hover"
        >
          <div className="min-w-0 text-right">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Next</div>
            <div className="mt-0.5 truncate text-sm font-semibold text-slate-800">{next.title}</div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition-colors group-hover:text-slate-700" />
        </Link>
      ) : (
        <div className="flex-1" />
      )}
    </nav>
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
  const theme = getSubjectTheme(subject?.name);
  const allowed = canView(topic);
  const completed = progress?.watched === true;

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

  const hasAnimation = !!topic.animation_json?.type
    && Array.isArray(topic.animation_json?.steps)
    && topic.animation_json.steps.length > 0;

  return (
    <div className="-mx-6 -my-8">
      {/* Gradient banner */}
      <header
        className="relative overflow-hidden px-6 pt-6 pb-6"
        style={{ background: theme.gradient }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-8 text-[10rem] leading-none opacity-15 select-none"
        >
          {theme.emoji}
        </div>

        <div className="relative mx-auto max-w-4xl">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm text-white/80 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <div className="hidden sm:block min-w-0 flex-1">
              <Breadcrumb subject={subject} chapter={chapter} topicTitle={topic.title} />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white drop-shadow-sm leading-tight">
                {topic.title}
              </h1>
              {topic.title_ur && (
                <p className="mt-1 font-urdu text-lg text-white/80" dir="rtl">
                  {topic.title_ur}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {subject && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur px-2.5 py-1 text-xs font-semibold text-white">
                    {theme.emoji} {subject.name}
                  </span>
                )}
                {hasAnimation && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 backdrop-blur px-2.5 py-1 text-xs font-semibold text-white">
                    🎬 Animated
                  </span>
                )}
                {topic.is_premium && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-amber-900">
                    <Sparkles className="h-3 w-3" /> Premium
                  </span>
                )}
              </div>
            </div>

            <div className="shrink-0">
              {!allowed ? null : completed ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-2 text-sm font-bold text-emerald-700 shadow-sm">
                  <CheckCircle2 className="h-4 w-4" />
                  Completed
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleMarkComplete}
                  disabled={marking}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-bold shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60"
                  style={{ color: theme.solid }}
                >
                  {marking ? (
                    <Spinner size="sm" className="border-slate-300 border-t-slate-700" />
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Mark as Completed
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-4xl px-6 py-8 space-y-6"
      >
        {/* Explanation */}
        <section className="rounded-2xl bg-white p-6 shadow-card">
          <SectionLabel color={theme.iconText}>📖 Explanation</SectionLabel>
          <div className="mt-3">
            <ExplanationPanel topic={topic} canView={allowed} onRead={handleRead} />
          </div>
        </section>

        {/* Formula */}
        {allowed && <FormulaBox formula={topic.animation_json?.formula} />}

        {/* Animated reaction */}
        {(hasAnimation || !allowed) && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-lg" aria-hidden="true">🎬</span>
              <SectionLabel color="text-slate-700">Animated reaction</SectionLabel>
              <span className="ml-auto text-xs text-slate-400">Interactive</span>
            </div>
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

        {/* Real-life */}
        {allowed && <RealLifeCallout text={topic.animation_json?.real_life_example} />}

        {/* Key points */}
        {allowed && <KeyPointsGrid points={topic.animation_json?.key_points} />}

        {/* Prev / Next */}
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
      <div className="-mx-6 -my-8">
        <div className="px-6 pt-6 pb-6 bg-slate-200 animate-pulse">
          <div className="mx-auto max-w-4xl space-y-3">
            <div className="h-4 w-1/3 rounded bg-slate-300" />
            <div className="h-8 w-3/4 rounded bg-slate-300" />
            <div className="h-4 w-1/4 rounded bg-slate-300" />
          </div>
        </div>
        <div className="mx-auto max-w-4xl px-6 py-8 animate-pulse space-y-6">
          <div className="h-40 w-full rounded-2xl bg-slate-200" />
          <div className="aspect-video w-full rounded-2xl bg-slate-200" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="h-20 rounded-xl bg-slate-200" />
            <div className="h-20 rounded-xl bg-slate-200" />
            <div className="h-20 rounded-xl bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !topic) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center shadow-card">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold tracking-tight text-slate-800">
          Topic not found
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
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
