import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, AlertCircle, BookOpen, Sparkles } from 'lucide-react';
import { useChapter } from '@/hooks/useChapters';
import { useTopicsByChapter } from '@/hooks/useTopics';
import { useAccess } from '@/hooks/useAccess';
import { useAuthStore } from '@/store/authStore';
import { useProgress } from '@/hooks/useProgress';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { TopicCard, TopicCardSkeleton } from '@/components/content/TopicCard';
import { getSubjectKey } from '@/components/content/SubjectCard';

const SUBJECT_PILL = {
  math: 'bg-subject-math/10 text-subject-math',
  bio: 'bg-subject-bio/10 text-subject-bio',
  chem: 'bg-subject-chem/10 text-subject-chem',
  phys: 'bg-subject-phys/10 text-subject-phys',
  cs: 'bg-subject-cs/10 text-subject-cs',
  eng: 'bg-subject-eng/10 text-subject-eng',
};

function Breadcrumb({ subject, chapter }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-ink-muted">
      <Link to="/dashboard" className="hover:text-ink transition-colors">
        Dashboard
      </Link>
      <ChevronRight className="h-3.5 w-3.5" />
      {subject ? (
        <Link
          to={`/subject/${subject.id}`}
          className="hover:text-ink transition-colors truncate max-w-[12rem]"
        >
          {subject.name}
        </Link>
      ) : (
        <span className="truncate max-w-[12rem]">Subject</span>
      )}
      <ChevronRight className="h-3.5 w-3.5" />
      <span className="text-ink truncate">{chapter.title}</span>
    </nav>
  );
}

function ChapterViewInner({ chapter }) {
  const { topics, loading, error } = useTopicsByChapter(chapter.id);
  const { canView } = useAccess();
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const { progressMap } = useProgress();
  const subject = chapter.subject ?? null;
  const subjectKey = getSubjectKey(subject?.name);
  const pillClass = SUBJECT_PILL[subjectKey] ?? SUBJECT_PILL.cs;

  return (
    <>
      {/* Header */}
      <header className="py-8">
        <Breadcrumb subject={subject} chapter={chapter} />
        <div className="mt-6">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {chapter.title}
          </h1>
          {chapter.title_ur && (
            <p className="mt-1.5 font-urdu text-lg text-ink-muted" dir="rtl">
              {chapter.title_ur}
            </p>
          )}
          {chapter.description && (
            <p className="mt-4 max-w-3xl text-base text-ink-muted">
              {chapter.description}
            </p>
          )}
          {subject && (
            <div className="mt-4">
              <Link
                to={`/subject/${subject.id}`}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${pillClass} hover:opacity-80 transition-opacity`}
              >
                <Sparkles className="h-3 w-3" />
                {subject.name}
                {subject.class_level ? ` · Class ${subject.class_level}` : ''}
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* Topics */}
      <section className="py-8">
        <h2 className="mb-6 font-display text-xl font-semibold tracking-tight text-ink">
          Topics in this chapter
        </h2>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <TopicCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-border bg-surface p-8 text-center">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-warm/10 text-accent-warm">
              <AlertCircle className="h-6 w-6" />
            </div>
            <p className="mt-4 font-display text-lg font-semibold tracking-tight text-ink">
              Couldn't load the topics
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => window.location.reload()}
            >
              Reload
            </Button>
          </div>
        ) : topics.length === 0 ? (
          <div className="rounded-3xl border border-border bg-surface p-12 text-center">
            <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-ink/5 text-ink-muted">
              <BookOpen className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
              Topics for this chapter are on the way
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
              We're preparing the content. Check back soon.
            </p>
            {isAdmin && (
              <Link to="/admin" className="mt-6 inline-block">
                <Button variant="primary" size="sm">
                  Add topics →
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic, i) => (
              <motion.div
                key={topic.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  ease: [0.22, 1, 0.36, 1],
                  delay: i * 0.06,
                }}
              >
                <TopicCard
                  topic={topic}
                  subjectName={subject?.name}
                  canView={canView(topic)}
                  watched={progressMap[topic.id]?.watched === true}
                />
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default function ChapterView() {
  const { id } = useParams();
  const { chapter, loading, error } = useChapter(id);

  if (loading) {
    return (
      <div className="py-8">
        <div className="space-y-3 animate-pulse">
          <div className="h-4 w-64 rounded bg-ink/5" />
          <div className="h-10 w-72 rounded bg-ink/5" />
          <div className="h-5 w-96 rounded bg-ink/5" />
        </div>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <TopicCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error || !chapter) {
    return (
      <div className="rounded-3xl border border-border bg-surface p-12 text-center">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-warm/10 text-accent-warm">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
          Chapter not found
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
          This chapter may have been removed or the link is incorrect.
        </p>
        <Link to="/dashboard" className="mt-6 inline-block">
          <Button variant="secondary" size="sm">
            Back to dashboard
          </Button>
        </Link>
      </div>
    );
  }

  return <ChapterViewInner chapter={chapter} />;
}
