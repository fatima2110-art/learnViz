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
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-ink-muted">
      <Link to="/dashboard" className="hover:text-ink transition-colors">
        Dashboard
      </Link>
      <ChevronRight className="h-3.5 w-3.5" />
      <span className="text-ink">{subjectName}</span>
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

  return (
    <div className="-mx-6 -my-8">
      {/* Header band */}
      <header className={`px-6 py-12 ${headerBg}`}>
        <div className="mx-auto max-w-4xl">
          <Breadcrumb subjectName={subject.name} />
          <div className="mt-6 flex items-start justify-between gap-6">
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
                {subject.name}
              </h1>
              {subject.name_ur && (
                <p className="mt-2 font-urdu text-xl text-ink-muted" dir="rtl">
                  {subject.name_ur}
                </p>
              )}
              {subject.description && (
                <p className="mt-4 max-w-2xl text-base text-ink-muted">
                  {subject.description}
                </p>
              )}
              <p className="mt-4 text-sm text-ink-muted">
                Class {subject.class_level} ·{' '}
                {totalChapters} {totalChapters === 1 ? 'chapter' : 'chapters'}
              </p>
            </div>
            <div
              aria-hidden="true"
              className="hidden lg:inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-surface shadow-soft"
            >
              <Icon className={`h-10 w-10 ${iconColor}`} strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </header>

      {/* Chapters list */}
      <section className="mx-auto max-w-4xl px-6 py-12">
        <h2 className="mb-6 font-display text-2xl font-semibold tracking-tight text-ink">
          Chapters
        </h2>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <ChapterCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-border bg-surface p-8 text-center">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-warm/10 text-accent-warm">
              <AlertCircle className="h-6 w-6" />
            </div>
            <p className="mt-4 font-display text-lg font-semibold tracking-tight text-ink">
              We couldn't load the chapters
            </p>
            <p className="mt-1 text-sm text-ink-muted">Try refreshing the page.</p>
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
          <div className="rounded-3xl border border-border bg-surface p-12 text-center">
            <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-ink/5 text-ink-muted">
              <BookOpen className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
              Chapters coming soon for {subject.name}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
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
          <ol className="space-y-4">
            {chapters.map((chapter, i) => (
              <motion.li
                key={chapter.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  ease: [0.22, 1, 0.36, 1],
                  delay: i * 0.06,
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
      </section>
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
        <div className="px-6 py-12 bg-ink/[0.03] animate-pulse">
          <div className="mx-auto max-w-4xl space-y-3">
            <div className="h-4 w-40 rounded bg-ink/5" />
            <div className="h-12 w-72 rounded bg-ink/5" />
            <div className="h-5 w-48 rounded bg-ink/5" />
          </div>
        </div>
        <section className="mx-auto max-w-4xl px-6 py-12 space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <ChapterCardSkeleton key={i} />
          ))}
        </section>
      </div>
    );
  }

  if (error || !subject) {
    return (
      <div className="rounded-3xl border border-border bg-surface p-12 text-center">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-warm/10 text-accent-warm">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
          Subject not found
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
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
