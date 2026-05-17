import { Link } from 'react-router-dom';
import { ChevronRight, CheckCircle2, Film } from 'lucide-react';
import { getSubjectTheme } from '@/components/content/SubjectCard';

export function ChapterCard({
  chapter,
  subjectName,
  totalTopics = 0,
  watchedTopics = 0,
  animationCount = 0,
}) {
  const theme = getSubjectTheme(subjectName);
  const pct = totalTopics > 0 ? Math.round((watchedTopics / totalTopics) * 100) : 0;
  const number = chapter.order_index ?? 0;
  const completed = totalTopics > 0 && watchedTopics === totalTopics;

  return (
    <Link
      to={`/chapter/${chapter.id}`}
      className={`group relative block overflow-hidden rounded-2xl bg-white shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${theme.ringFocus}`}
    >
      <div className="flex items-center gap-4 p-5 pb-6">
        {/* Subject-color number circle */}
        <span
          aria-hidden="true"
          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-lg font-bold text-white shadow-sm"
          style={{ background: theme.gradient }}
        >
          {String(number || '?').padStart(2, '0')}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-base font-semibold tracking-tight text-slate-800 sm:text-lg">
              {chapter.title}
            </h3>
            {chapter.title_ur && (
              <p
                className="hidden sm:block font-urdu text-sm text-slate-400 shrink-0"
                dir="rtl"
              >
                {chapter.title_ur}
              </p>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {totalTopics} {totalTopics === 1 ? 'topic' : 'topics'}
            {watchedTopics > 0 && (
              <>
                {' '}· <span className="text-slate-700">{watchedTopics} completed</span>
              </>
            )}
          </p>
          {animationCount > 0 && (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 border border-rose-200">
              <Film className="h-3 w-3" /> {animationCount} {animationCount === 1 ? 'animation' : 'animations'}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {completed ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-700 border border-green-200">
              <CheckCircle2 className="h-3.5 w-3.5" /> Done
            </span>
          ) : (
            <span
              className="text-sm font-bold tabular-nums"
              style={{ color: theme.solid }}
            >
              {pct}%
            </span>
          )}
          <ChevronRight className="h-5 w-5 text-slate-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-slate-700" />
        </div>
      </div>

      {/* Full-width gradient progress bar pinned to bottom edge */}
      <div
        className="h-1.5 w-full bg-slate-100"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full transition-[width] duration-500"
          style={{ width: `${pct}%`, background: theme.gradient }}
        />
      </div>
    </Link>
  );
}

export function ChapterCardSkeleton() {
  return (
    <div className="rounded-2xl bg-white shadow-card overflow-hidden">
      <div className="flex items-center gap-4 p-5 animate-pulse">
        <div className="h-12 w-12 shrink-0 rounded-xl bg-slate-200" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-5 w-1/2 rounded bg-slate-200" />
          <div className="h-3 w-1/3 rounded bg-slate-200" />
        </div>
        <div className="h-4 w-10 rounded bg-slate-200" />
        <div className="h-5 w-5 rounded bg-slate-200" />
      </div>
      <div className="h-1.5 w-full bg-slate-100" />
    </div>
  );
}

export default ChapterCard;
