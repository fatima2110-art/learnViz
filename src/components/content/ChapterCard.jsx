import { Link } from 'react-router-dom';
import { ChevronRight, CheckCircle2 } from 'lucide-react';
import { getSubjectKey } from '@/components/content/SubjectCard';

// Soft tinted number circle per subject (matches the light-theme palette).
const NUMBER_TINT = {
  math: 'bg-blue-100 text-blue-700',
  bio: 'bg-emerald-100 text-emerald-700',
  chem: 'bg-rose-100 text-rose-700',
  phys: 'bg-violet-100 text-violet-700',
  cs: 'bg-slate-100 text-slate-700',
  eng: 'bg-amber-100 text-amber-700',
};

// Solid subject color used for the progress bar fill.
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
  const numberTint = NUMBER_TINT[key] ?? NUMBER_TINT.cs;
  const barBg = PROGRESS_BAR[key] ?? PROGRESS_BAR.cs;
  const pct = totalTopics > 0 ? Math.round((watchedTopics / totalTopics) * 100) : 0;
  const number = chapter.order_index ?? 0;
  const completed = totalTopics > 0 && watchedTopics === totalTopics;

  return (
    <Link
      to={`/chapter/${chapter.id}`}
      className="group relative block overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
    >
      <div className="flex items-center gap-4 p-5 pb-6">
        <span
          aria-hidden="true"
          className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-lg font-bold ${numberTint}`}
        >
          {String(number || '?').padStart(2, '0')}
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-semibold tracking-tight text-stone-900 sm:text-lg">
            {chapter.title}
          </h3>
          {chapter.title_ur && (
            <p className="mt-0.5 font-urdu text-sm text-stone-500" dir="rtl">
              {chapter.title_ur}
            </p>
          )}
          <p className="mt-1 text-xs text-stone-500">
            {totalTopics} {totalTopics === 1 ? 'topic' : 'topics'}
            {watchedTopics > 0 && (
              <>
                {' '}· <span className="text-stone-700">{watchedTopics} completed</span>
              </>
            )}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {completed ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-xs font-semibold text-green-700 border border-green-200">
              <CheckCircle2 className="h-3.5 w-3.5" /> Done
            </span>
          ) : (
            <span className="text-xs font-medium tabular-nums text-stone-500">{pct}%</span>
          )}
          <ChevronRight className="h-5 w-5 text-stone-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-stone-600" />
        </div>
      </div>

      {/* Full-width progress bar pinned to bottom edge */}
      <div
        className="h-1 w-full bg-stone-100"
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
    </Link>
  );
}

export function ChapterCardSkeleton() {
  return (
    <div className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center gap-4 p-5 animate-pulse">
        <div className="h-11 w-11 shrink-0 rounded-xl bg-stone-200" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-5 w-1/2 rounded bg-stone-200" />
          <div className="h-3 w-1/3 rounded bg-stone-200" />
        </div>
        <div className="h-4 w-10 rounded bg-stone-200" />
        <div className="h-5 w-5 rounded bg-stone-200" />
      </div>
      <div className="h-1 w-full bg-stone-100" />
    </div>
  );
}

export default ChapterCard;
