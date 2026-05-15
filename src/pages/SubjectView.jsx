import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, BookOpen, AlertCircle } from 'lucide-react';
import { getSubjectById } from '@/lib/queries/subjects';
import { useChaptersBySubject } from '@/hooks/useChapters';
import { useAuthStore } from '@/store/authStore';
import { useProgress } from '@/hooks/useProgress';
import { getTopicIdsByChapters } from '@/lib/queries/progress';
import { Button } from '@/components/ui/Button';
import { ChapterCard, ChapterCardSkeleton } from '@/components/content/ChapterCard';
import { getSubjectTheme } from '@/components/content/SubjectCard';

function Breadcrumb({ subjectName }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-white/80">
      <Link to="/dashboard" className="hover:text-white transition-colors">
        Dashboard
      </Link>
      <ChevronRight className="h-3.5 w-3.5" />
      <span className="text-white font-medium">{subjectName}</span>
    </nav>
  );
}

function SubjectViewInner({ subject }) {
  const { chapters, loading, error } = useChaptersBySubject(subject.id);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const { progressMap } = useProgress();
  const theme = getSubjectTheme(subject.name);

  const totalChapters = chapters?.length ?? 0;

  const [topicsByChapter, setTopicsByChapter] = useState({});

  useEffect(() => {
    if (!chapters.length) return;
    const chapterIds = chapters.map((c) => c.id);
    getTopicIdsByChapters(chapterIds).then(({ data }) => {
      const map = {};
      (data ?? []).forEach((t) => {
        if (!map[t.chapter_id]) map[t.chapter_id] = [];
        map[t.chapter_id].push(t.id);
      });
      setTopicsByChapter(map);
    });
  }, [chapters]);

  const watchedByChapter = useMemo(() => {
    const result = {};
    Object.entries(topicsByChapter).forEach(([chapterId, topicIds]) => {
      result[chapterId] = topicIds.filter((id) => progressMap[id]?.watched).length;
    });
    return result;
  }, [topicsByChapter, progressMap]);

  const overallTotal = useMemo(
    () => Object.values(topicsByChapter).reduce((sum, arr) => sum + arr.length, 0),
    [topicsByChapter],
  );
  const overallWatched = useMemo(
    () => Object.values(watchedByChapter).reduce((sum, n) => sum + n, 0),
    [watchedByChapter],
  );
  const overallPct = overallTotal > 0 ? Math.round((overallWatched / overallTotal) * 100) : 0;

  return (
    <div className="-mx-6 -my-8">
      {/* Gradient banner header */}
      <header
        className="relative overflow-hidden px-6 pt-8 pb-12"
        style={{ background: theme.gradient }}
      >
        {/* Faded emoji decoration */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 -bottom-10 text-[14rem] leading-none opacity-15 select-none"
        >
          {theme.emoji}
        </div>

        <div className="relative mx-auto max-w-5xl">
          <Breadcrumb subjectName={subject.name} />
          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <span
                aria-hidden="true"
                className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur text-3xl shadow-card"
              >
                {theme.emoji}
              </span>
              <div className="min-w-0">
                <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl drop-shadow-sm">
                  {subject.name}
                </h1>
                <p className="mt-1 text-sm text-white/80">
                  Class {subject.class_level} · Punjab Board ·{' '}
                  {totalChapters} {totalChapters === 1 ? 'chapter' : 'chapters'}
                </p>
              </div>
            </div>

            {overallTotal > 0 && (
              <div className="hidden sm:block text-right shrink-0">
                <div className="font-display text-4xl font-bold text-white drop-shadow-sm tabular-nums">
                  {overallPct}%
                </div>
                <p className="text-xs text-white/80 uppercase tracking-wider">complete</p>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-8">
        {/* Overall progress card */}
        {overallTotal > 0 && (
          <div className="-mt-8 mb-8 rounded-2xl bg-white p-5 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-slate-700">
                <span className="font-bold text-slate-900">{overallWatched}</span> of{' '}
                <span className="font-bold text-slate-900">{overallTotal}</span> topics completed
              </p>
              <span className="text-sm font-bold tabular-nums" style={{ color: theme.solid }}>
                {overallPct}%
              </span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full transition-[width] duration-500"
                style={{ width: `${overallPct}%`, background: theme.gradient }}
              />
            </div>
          </div>
        )}

        {/* Chapters list */}
        <h2 className="mb-4 font-display text-lg font-bold tracking-tight text-slate-800">
          Chapters
        </h2>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <ChapterCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-white p-8 text-center shadow-card">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
              <AlertCircle className="h-6 w-6" />
            </div>
            <p className="mt-4 font-display text-lg font-bold tracking-tight text-slate-800">
              We couldn't load the chapters
            </p>
            <p className="mt-1 text-sm text-slate-500">Try refreshing the page.</p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => window.location.reload()}
            >
              Reload
            </Button>
          </div>
        ) : chapters.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-card">
            <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <BookOpen className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-slate-800">
              Chapters coming soon for {subject.name}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              We're preparing the syllabus. Check back shortly.
            </p>
            {isAdmin && (
              <Link to="/admin" className="mt-6 inline-block">
                <Button variant="primary" size="sm">
                  Add chapters →
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <ol className="space-y-3">
            {chapters.map((chapter, i) => (
              <motion.li
                key={chapter.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  ease: [0.22, 1, 0.36, 1],
                  delay: i * 0.04,
                }}
              >
                <ChapterCard
                  chapter={chapter}
                  subjectName={subject.name}
                  totalTopics={topicsByChapter[chapter.id]?.length ?? 0}
                  watchedTopics={watchedByChapter[chapter.id] ?? 0}
                />
              </motion.li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

export default function SubjectView() {
  const { id } = useParams();
  const [subject, setSubject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return undefined;
    let cancelled = false;
    setLoading(true);
    setError(null);
    getSubjectById(id).then(({ data, error: err }) => {
      if (cancelled) return;
      if (err) setError(err);
      setSubject(data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="-mx-6 -my-8">
        <div className="px-6 pt-8 pb-12 bg-slate-200 animate-pulse">
          <div className="mx-auto max-w-5xl flex items-center gap-4">
            <div className="h-14 w-14 shrink-0 rounded-2xl bg-slate-300" />
            <div className="flex-1 space-y-2">
              <div className="h-7 w-48 rounded bg-slate-300" />
              <div className="h-4 w-64 rounded bg-slate-300" />
            </div>
          </div>
        </div>
        <section className="mx-auto max-w-5xl px-6 py-8 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <ChapterCardSkeleton key={i} />
          ))}
        </section>
      </div>
    );
  }

  if (error || !subject) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center shadow-card">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold tracking-tight text-slate-800">
          Subject not found
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
          This subject may have been removed or the link is incorrect.
        </p>
        <Link to="/dashboard" className="mt-6 inline-block">
          <Button variant="secondary" size="sm">
            Back to dashboard
          </Button>
        </Link>
      </div>
    );
  }

  return <SubjectViewInner subject={subject} />;
}
