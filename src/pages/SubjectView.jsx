import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChevronRight,
  BookOpen,
  Calculator,
  Sprout,
  FlaskConical,
  Atom,
  Code2,
  BookType,
  AlertCircle,
} from 'lucide-react';
import { getSubjectById } from '@/lib/queries/subjects';
import { useChaptersBySubject } from '@/hooks/useChapters';
import { useAuthStore } from '@/store/authStore';
import { useProgress } from '@/hooks/useProgress';
import { getTopicIdsByChapters } from '@/lib/queries/progress';
import { Button } from '@/components/ui/Button';
import { ChapterCard, ChapterCardSkeleton } from '@/components/content/ChapterCard';
import { getSubjectKey } from '@/components/content/SubjectCard';

const SUBJECT_ICON = {
  math: Calculator,
  bio: Sprout,
  chem: FlaskConical,
  phys: Atom,
  cs: Code2,
  eng: BookType,
};

const HEADER_BG = {
  math: 'bg-subject-math/[0.08]',
  bio: 'bg-subject-bio/[0.08]',
  chem: 'bg-subject-chem/[0.08]',
  phys: 'bg-subject-phys/[0.08]',
  cs: 'bg-subject-cs/[0.08]',
  eng: 'bg-subject-eng/[0.08]',
};

const ICON_TINT = {
  math: 'text-subject-math',
  bio: 'text-subject-bio',
  chem: 'text-subject-chem',
  phys: 'text-subject-phys',
  cs: 'text-subject-cs',
  eng: 'text-subject-eng',
};

function Breadcrumb({ subjectName }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-stone-500">
      <Link to="/dashboard" className="hover:text-stone-900 transition-colors">
        Dashboard
      </Link>
      <ChevronRight className="h-3.5 w-3.5" />
      <span className="text-stone-900">{subjectName}</span>
    </nav>
  );
}

function SubjectViewInner({ subject }) {
  const { chapters, loading, error } = useChaptersBySubject(subject.id);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const { progressMap } = useProgress();
  const key = getSubjectKey(subject.name);
  const Icon = SUBJECT_ICON[key] ?? Code2;
  const headerBg = HEADER_BG[key] ?? HEADER_BG.cs;
  const iconColor = ICON_TINT[key] ?? ICON_TINT.cs;

  const totalChapters = chapters?.length ?? 0;

  // Load topic IDs per chapter for progress computation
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

  // Derive watched count per chapter from progressMap
  const watchedByChapter = useMemo(() => {
    const result = {};
    Object.entries(topicsByChapter).forEach(([chapterId, topicIds]) => {
      result[chapterId] = topicIds.filter((id) => progressMap[id]?.watched).length;
    });
    return result;
  }, [topicsByChapter, progressMap]);

  // Overall progress across the subject (sum of watched / sum of total).
  const overallTotal = useMemo(
    () => Object.values(topicsByChapter).reduce((sum, arr) => sum + arr.length, 0),
    [topicsByChapter],
  );
  const overallWatched = useMemo(
    () => Object.values(watchedByChapter).reduce((sum, n) => sum + n, 0),
    [watchedByChapter],
  );
  const overallPct = overallTotal > 0 ? Math.round((overallWatched / overallTotal) * 100) : 0;

  // Solid subject color for the overall progress bar fill.
  const BAR_BG = {
    math: 'bg-subject-math',
    bio: 'bg-subject-bio',
    chem: 'bg-subject-chem',
    phys: 'bg-subject-phys',
    cs: 'bg-subject-cs',
    eng: 'bg-subject-eng',
  };
  const overallBarBg = BAR_BG[key] ?? BAR_BG.cs;

  return (
    <div className="-mx-6 -my-8 bg-stone-50 min-h-[calc(100vh-4rem)]">
      {/* Header band */}
      <header className={`px-6 pt-10 pb-8 ${headerBg}`}>
        <div className="mx-auto max-w-4xl">
          <Breadcrumb subjectName={subject.name} />
          <div className="mt-5 flex items-center gap-4">
            <div
              aria-hidden="true"
              className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm"
            >
              <Icon className={`h-7 w-7 ${iconColor}`} strokeWidth={1.75} />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                {subject.name}
              </h1>
              <p className="mt-1 text-sm text-stone-500">
                Class {subject.class_level} · Punjab Board ·{' '}
                {totalChapters} {totalChapters === 1 ? 'chapter' : 'chapters'}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-8">
        {/* Overall progress */}
        {overallTotal > 0 && (
          <div className="mb-8 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-stone-700">
                <span className="font-semibold text-stone-900">{overallWatched}</span> of{' '}
                <span className="font-semibold text-stone-900">{overallTotal}</span> topics
                completed
              </p>
              <span className="text-sm font-semibold tabular-nums text-stone-900">{overallPct}%</span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-stone-100">
              <div
                className={`h-full ${overallBarBg} transition-[width] duration-500`}
                style={{ width: `${overallPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Chapters list */}
        <h2 className="mb-4 font-display text-lg font-semibold tracking-tight text-stone-900">
          Chapters
        </h2>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <ChapterCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
              <AlertCircle className="h-6 w-6" />
            </div>
            <p className="mt-4 font-display text-lg font-semibold tracking-tight text-stone-900">
              We couldn't load the chapters
            </p>
            <p className="mt-1 text-sm text-stone-500">Try refreshing the page.</p>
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
          <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-100 text-stone-400">
              <BookOpen className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-stone-900">
              Chapters coming soon for {subject.name}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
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
      <div className="-mx-6 -my-8 bg-stone-50 min-h-[calc(100vh-4rem)]">
        <div className="px-6 pt-10 pb-8 bg-stone-100 animate-pulse">
          <div className="mx-auto max-w-4xl flex items-center gap-4">
            <div className="h-14 w-14 shrink-0 rounded-2xl bg-stone-200" />
            <div className="flex-1 space-y-2">
              <div className="h-7 w-48 rounded bg-stone-200" />
              <div className="h-4 w-64 rounded bg-stone-200" />
            </div>
          </div>
        </div>
        <section className="mx-auto max-w-4xl px-6 py-8 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <ChapterCardSkeleton key={i} />
          ))}
        </section>
      </div>
    );
  }

  if (error || !subject) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center shadow-sm">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-xl font-semibold tracking-tight text-stone-900">
          Subject not found
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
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
