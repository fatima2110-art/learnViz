import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getSubjectKey } from '@/components/content/SubjectCard';

const NUMBER_BG = {
  math: 'bg-subject-math',
  bio: 'bg-subject-bio',
  chem: 'bg-subject-chem',
  phys: 'bg-subject-phys',
  cs: 'bg-subject-cs',
  eng: 'bg-subject-eng',
};

const PROGRESS_BAR = {
  math: 'bg-subject-math',
  bio: 'bg-subject-bio',
  chem: 'bg-subject-chem',
  phys: 'bg-subject-phys',
  cs: 'bg-subject-cs',
  eng: 'bg-subject-eng',
};

export function ChapterCard({
  chapter,
  subjectName,
  totalTopics = 0,
  watchedTopics = 0,
}) {
  const key = getSubjectKey(subjectName);
  const numberBg = NUMBER_BG[key] ?? NUMBER_BG.cs;
  const barBg = PROGRESS_BAR[key] ?? PROGRESS_BAR.cs;
  const pct = totalTopics > 0 ? Math.round((watchedTopics / totalTopics) * 100) : 0;
  const number = chapter.order_index ?? 0;

  return (
    <Link
      to={`/chapter/${chapter.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-border bg-surface p-6 shadow-soft transition-[background-color,box-shadow,transform] duration-200 hover:bg-canvas hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
    >
      <span
        aria-hidden="true"
        className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${numberBg} font-display text-xl font-bold text-white`}
      >
        {number || '?'}
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="font-display text-xl font-semibold tracking-tight text-ink">
          {chapter.title}
        </h3>
        {chapter.title_ur && (
          <p className="mt-0.5 font-urdu text-base text-ink-muted" dir="rtl">
            {chapter.title_ur}
          </p>
        )}
        {chapter.description && (
          <p className="mt-1.5 text-sm text-ink-muted line-clamp-2">
            {chapter.description}
          </p>
        )}
      </div>

      <div className="hidden sm:flex flex-col items-end gap-2 shrink-0">
        <span className="text-xs text-ink-muted">
          {watchedTopics}/{totalTopics} topics
        </span>
        <div
          className="h-1.5 w-32 rounded-full bg-ink/10 overflow-hidden"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`h-full ${barBg} transition-[width] duration-500`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <ChevronRight className="h-5 w-5 shrink-0 text-ink-muted transition-transform duration-200 group-hover:translate-x-1" />
    </Link>
  );
}

export function ChapterCardSkeleton() {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-6 animate-pulse">
      <div className="h-12 w-12 shrink-0 rounded-xl bg-ink/5" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="h-5 w-1/3 rounded bg-ink/5" />
        <div className="h-4 w-2/3 rounded bg-ink/5" />
      </div>
      <div className="hidden sm:block h-1.5 w-32 rounded-full bg-ink/5" />
      <div className="h-5 w-5 rounded bg-ink/5" />
    </div>
  );
}

export default ChapterCard;
