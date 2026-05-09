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
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm text-ink-muted">
      {subject && (
        <Link
          to={`/subject/${subject.id}`}
          className="hover:text-ink transition-colors truncate max-w-[10rem]"
        >
          {subject.name}
        </Link>
      )}
      {subject && <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
      {chapter && (
        <Link
          to={`/chapter/${chapter.id}`}
          className="hover:text-ink transition-colors truncate max-w-[10rem]"
        >
          {chapter.title}
        </Link>
      )}
      <ChevronRight className="h-3.5 w-3.5 shrink-0" />
      <span className="text-ink truncate">{topicTitle}</span>
    </nav>
  );
}

function LockedAnimationCard() {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
        <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-surface shadow-soft text-ink-muted">
          <Lock className="h-9 w-9" />
        </span>
        <p className="font-display text-xl font-semibold tracking-tight text-ink">Premium animation</p>
        <p className="text-sm text-ink-muted">Upgrade to unlock this animation.</p>
        <Link to="/pricing" className="mt-2">
          <Button variant="primary" size="sm">
            <Sparkles className="h-4 w-4" /> Upgrade Now
          </Button>
        </Link>
      </div>
      <div className="absolute inset-0 bg-canvas/40 backdrop-blur-[2px]" />
    </div>
  );
}

function PaywallCard() {
  return (
    <div className="rounded-2xl border border-border bg-gradient-to-br from-accent/5 via-surface to-accent-warm/5 p-8">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-warm/15 text-accent-warm">
        <Lock className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink">
        This is a Premium topic
      </h3>
      <p className="mt-2 text-base text-ink-muted">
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
      className={`prose prose-ink max-w-none prose-headings:font-display prose-headings:tracking-tight prose-p:text-ink prose-p:leading-relaxed prose-li:text-ink prose-strong:text-ink ${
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

  const tabs = [
    {
      id: 'explanation',
      label: 'Explanation',
      content: <MarkdownBody>{topic.explanation}</MarkdownBody>,
    },
  ];

  if (topic.explanation_ur) {
    tabs.push({
      id: 'urdu',
      label: 'اردو',
      content: <MarkdownBody urdu>{topic.explanation_ur}</MarkdownBody>,
    });
  }

  tabs.push({
    id: 'notes',
    label: 'Notes',
    content: (
      <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
        <p className="text-sm text-ink-muted">Personal notes coming soon.</p>
      </div>
    ),
  });

  return (
    <>
      <Tabs tabs={tabs} />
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

  return (
    <div className="-mx-6 -my-8">
      {/* Sticky top bar */}
      <div className="sticky top-0 lg:top-0 z-10 border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-ink-muted hover:text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button
              type="button"
              onClick={handleBack}
              aria-label="Back"
              className="sm:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="hidden sm:block min-w-0 flex-1">
              <Breadcrumb subject={subject} chapter={chapter} topicTitle={topic.title} />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {topic.is_premium && <Badge variant="premium">Premium</Badge>}
            {!allowed ? null : completed ? (
              <Badge variant="premium" className="px-3 py-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Completed
              </Badge>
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
                    Mark Complete
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left — animation player */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-3 lg:order-1"
          >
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
          </motion.div>

          {/* Right — title + explanation */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-2 lg:order-2"
          >
            <h1 className="font-display text-2xl font-semibold tracking-tight text-ink leading-snug">
              {topic.title}
            </h1>
            {topic.title_ur && (
              <p className="mt-1 font-urdu text-lg text-ink-muted" dir="rtl">
                {topic.title_ur}
              </p>
            )}

            <div className="mt-6">
              <ExplanationPanel topic={topic} canView={allowed} onRead={handleRead} />
            </div>
          </motion.div>
        </div>

        {chapter && (
          <RelatedTopicsRail
            chapterId={chapter.id}
            currentTopicId={topic.id}
            subjectName={subject?.name}
            canViewFn={canView}
          />
        )}
      </div>
    </div>
  );
}

export default function TopicView() {
  const { id } = useParams();
  const { topic, loading, error } = useTopic(id);

  if (loading) {
    return (
      <div className="-mx-6 -my-8">
        <div className="border-b border-border bg-surface/95 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-6 py-4 animate-pulse">
            <div className="h-5 w-1/2 rounded bg-ink/5" />
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 animate-pulse">
            <div className="lg:col-span-3 aspect-video rounded-2xl bg-ink/5" />
            <div className="lg:col-span-2 space-y-3">
              <div className="h-7 w-3/4 rounded bg-ink/5" />
              <div className="h-5 w-1/2 rounded bg-ink/5" />
              <div className="h-32 w-full rounded bg-ink/5" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !topic) {
    return (
      <div className="rounded-3xl border border-border bg-surface p-12 text-center">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-warm/10 text-accent-warm">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
          Topic not found
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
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
