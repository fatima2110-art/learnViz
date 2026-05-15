import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calculator,
  Sprout,
  FlaskConical,
  Atom,
  Code2,
  BookType,
  BookOpen,
  Layers,
} from 'lucide-react';

/* Subject-name → semantic key (used by ChapterCard / TopicCard for icon + tint
   class lookups elsewhere in the app). Falls back to `cs` for unknown names. */
const SUBJECT_KEY = {
  Mathematics: 'math',
  Math: 'math',
  Maths: 'math',
  Biology: 'bio',
  Chemistry: 'chem',
  Physics: 'phys',
  'Computer Science': 'cs',
  English: 'eng',
};

const SUBJECT_ICON = {
  math: Calculator,
  bio: Sprout,
  chem: FlaskConical,
  phys: Atom,
  cs: Code2,
  eng: BookType,
};

// Soft tinted backgrounds for the 40×40 icon bubble.
const ICON_TINT = {
  math: 'bg-blue-100 text-blue-700',
  bio: 'bg-emerald-100 text-emerald-700',
  chem: 'bg-rose-100 text-rose-700',
  phys: 'bg-violet-100 text-violet-700',
  cs: 'bg-slate-100 text-slate-700',
  eng: 'bg-amber-100 text-amber-700',
};

// Solid subject color for the bottom-edge progress bar.
const PROGRESS_BAR = {
  math: 'bg-subject-math',
  bio: 'bg-subject-bio',
  chem: 'bg-subject-chem',
  phys: 'bg-subject-phys',
  cs: 'bg-subject-cs',
  eng: 'bg-subject-eng',
};

export function getSubjectKey(name) {
  return SUBJECT_KEY[name] ?? 'cs';
}

export function SubjectCard({
  subject,
  index = 0,
  progressPercent = 0,
  chapterCount = 0,
  topicCount = 0,
  animationCount = 0,
}) {
  const key = getSubjectKey(subject.name);
  const Icon = SUBJECT_ICON[key] ?? Code2;
  const iconTint = ICON_TINT[key] ?? ICON_TINT.cs;
  const barBg = PROGRESS_BAR[key] ?? PROGRESS_BAR.cs;
  const pct = Math.max(0, Math.min(100, progressPercent));

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        ease: [0.22, 1, 0.36, 1],
        delay: index * 0.05,
      }}
    >
      <Link
        to={`/subject/${subject.id}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
      >
        <div className="p-5 pb-6">
          {/* Top row — icon + name + chapter count */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconTint}`}>
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <h3 className="font-display text-lg font-semibold tracking-tight text-stone-900 truncate">
                {subject.name}
              </h3>
            </div>
            {chapterCount > 0 && (
              <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600">
                <BookOpen className="h-3 w-3" />
                {chapterCount}
              </span>
            )}
          </div>

          {/* Description */}
          {subject.description ? (
            <p className="mt-3 text-sm text-stone-500 line-clamp-2 leading-relaxed">
              {subject.description}
            </p>
          ) : (
            <p className="mt-3 text-sm text-stone-400 italic">
              Class {subject.class_level} curriculum
            </p>
          )}

          {/* Bottom chips */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {topicCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-700 border border-stone-200">
                <Layers className="h-3 w-3" />
                {topicCount} {topicCount === 1 ? 'topic' : 'topics'}
              </span>
            )}
            {animationCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 border border-rose-200">
                🎬 {animationCount} {animationCount === 1 ? 'animation' : 'animations'}
              </span>
            )}
            <span className="ml-auto text-xs font-medium tabular-nums text-stone-400">{pct}%</span>
          </div>
        </div>

        {/* Bottom-edge progress bar */}
        <div
          className="h-1 w-full bg-stone-100"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${subject.name} progress`}
        >
          <div
            className={`h-full ${barBg} transition-[width] duration-500`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </Link>
    </motion.div>
  );
}

export function SubjectCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <div className="p-5 pb-6 animate-pulse">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="h-10 w-10 shrink-0 rounded-full bg-stone-200" />
            <div className="h-5 w-32 rounded bg-stone-200" />
          </div>
          <div className="h-6 w-12 rounded-full bg-stone-200" />
        </div>
        <div className="mt-3 h-4 w-full rounded bg-stone-200" />
        <div className="mt-1 h-4 w-3/4 rounded bg-stone-200" />
        <div className="mt-4 flex gap-2">
          <div className="h-6 w-20 rounded-full bg-stone-200" />
          <div className="h-6 w-24 rounded-full bg-stone-200" />
        </div>
      </div>
      <div className="h-1 w-full bg-stone-100" />
    </div>
  );
}

export default SubjectCard;
