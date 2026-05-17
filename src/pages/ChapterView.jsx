import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, AlertCircle, BookOpen, Sparkles } from 'lucide-react';
import { useChapter } from '@/hooks/useChapters';
import { useTopicsByChapter } from '@/hooks/useTopics';
import { useAccess } from '@/hooks/useAccess';
import { useAuthStore } from '@/store/authStore';
import { useProgress } from '@/hooks/useProgress';
import { Button } from '@/components/ui/Button';
import { TopicCard, TopicCardSkeleton } from '@/components/content/TopicCard';
import { getSubjectKey } from '@/components/content/SubjectCard';
import { useLanguage } from '@/i18n/LanguageProvider';

// Soft tinted background for the subject chip (matches ChapterCard / SubjectCard).
const SUBJECT_PILL = {
  math: 'bg-blue-100 text-blue-700 border-blue-200',
  bio: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  chem: 'bg-rose-100 text-rose-700 border-rose-200',
  phys: 'bg-violet-100 text-violet-700 border-violet-200',
  cs: 'bg-slate-100 text-slate-700 border-slate-200',
  eng: 'bg-amber-100 text-amber-700 border-amber-200',
};

function Breadcrumb({ subject, chapter }) {
  const { t } = useLanguage();
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-stone-500">
      <Link to="/dashboard" className="hover:text-stone-900 transition-colors">
        {t('chapterView.dashboard')}
      </Link>
      <ChevronRight className="h-3.5 w-3.5" />
      {subject ? (
        <Link
          to={`/subject/${subject.id}`}
          className="hover:text-stone-900 transition-colors truncate max-w-[12rem]"
        >
          {subject.name}
        </Link>
      ) : (
        <span className="truncate max-w-[12rem]">{t('chapterView.subject')}</span>
      )}
      <ChevronRight className="h-3.5 w-3.5" />
      <span className="text-stone-900 truncate">{chapter.title}</span>
    </nav>
  );
}

function ChapterViewInner({ chapter }) {
  const { t } = useLanguage();
  const { topics, loading, error } = useTopicsByChapter(chapter.id);
  const { canView } = useAccess();
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const { progressMap } = useProgress();
  const subject = chapter.subject ?? null;
  const subjectKey = getSubjectKey(subject?.name);
  const pillClass = SUBJECT_PILL[subjectKey] ?? SUBJECT_PILL.cs;

  return (
    <div className="-mx-6 -my-8">
      <div className="mx-auto max-w-6xl px-6 py-8 space-y-8">
        {/* Header */}
        <header>
          <Breadcrumb subject={subject} chapter={chapter} />
          <div className="mt-5">
            {subject && (
              <Link
                to={`/subject/${subject.id}`}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold border ${pillClass} hover:opacity-80 transition-opacity`}
              >
                <Sparkles className="h-3 w-3" />
                {subject.name}
                {subject.class_level ? ` · ${t('dashboard.classLevel', { n: subject.class_level })}` : ''}
              </Link>
            )}
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
              {chapter.title}
            </h1>
            {chapter.title_ur && (
              <p className="mt-1 font-urdu text-lg text-stone-500" dir="rtl">
                {chapter.title_ur}
              </p>
            )}
            {chapter.description && (
              <p className="mt-3 max-w-3xl text-sm text-stone-500 leading-relaxed">
                {chapter.description}
              </p>
            )}
          </div>
        </header>

        {/* Topics */}
        <section>
          <h2 className="mb-4 font-display text-lg font-bold tracking-tight text-stone-900">
            {t('chapterView.topicsHeading')}
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <TopicCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <AlertCircle className="h-6 w-6" />
              </div>
              <p className="mt-4 font-display text-lg font-bold tracking-tight text-stone-900">
                {t('chapterView.couldNotLoad')}
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-4"
                onClick={() => window.location.reload()}
              >
                {t('chapterView.reload')}
              </Button>
            </div>
          ) : topics.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center shadow-sm">
              <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-100 text-stone-400">
                <BookOpen className="h-8 w-8" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-stone-900">
                {t('chapterView.onTheWay')}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
                {t('chapterView.preparing')}
              </p>
              {isAdmin && (
                <Link to="/admin" className="mt-6 inline-block">
                  <Button variant="primary" size="sm">
                    {t('chapterView.addTopics')}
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
                    duration: 0.4,
                    ease: [0.22, 1, 0.36, 1],
                    delay: i * 0.04,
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
      </div>
    </div>
  );
}

export default function ChapterView() {
  const { id } = useParams();
  const { t } = useLanguage();
  const { chapter, loading, error } = useChapter(id);

  if (loading) {
    return (
      <div className="-mx-6 -my-8">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <div className="space-y-3 animate-pulse">
            <div className="h-4 w-64 rounded bg-stone-200" />
            <div className="h-8 w-72 rounded bg-stone-200" />
            <div className="h-4 w-96 rounded bg-stone-200" />
          </div>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <TopicCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !chapter) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center shadow-sm">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold tracking-tight text-stone-900">
          {t('chapterView.notFound')}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
          {t('chapterView.notFoundBody')}
        </p>
        <Link to="/dashboard" className="mt-6 inline-block">
          <Button variant="secondary" size="sm">
            {t('chapterView.backDashboard')}
          </Button>
        </Link>
      </div>
    );
  }

  return <ChapterViewInner chapter={chapter} />;
}
