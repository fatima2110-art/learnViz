import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calculator,
  Sprout,
  FlaskConical,
  Atom,
  Code2,
  BookType,
  ArrowRight,
  BookOpen,
} from 'lucide-react';

/* Subject-name → tailwind subject key. Falls back to `cs` for unknown names. */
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

/* Static class strings so Tailwind's purge keeps them all. */
const STYLES = {
  math: {
    bg: 'bg-subject-math/[0.08] hover:bg-subject-math/[0.16]',
    text: 'text-subject-math',
    bar: 'bg-subject-math',
  },
  bio: {
    bg: 'bg-subject-bio/[0.08] hover:bg-subject-bio/[0.16]',
    text: 'text-subject-bio',
    bar: 'bg-subject-bio',
  },
  chem: {
    bg: 'bg-subject-chem/[0.08] hover:bg-subject-chem/[0.16]',
    text: 'text-subject-chem',
    bar: 'bg-subject-chem',
  },
  phys: {
    bg: 'bg-subject-phys/[0.08] hover:bg-subject-phys/[0.16]',
    text: 'text-subject-phys',
    bar: 'bg-subject-phys',
  },
  cs: {
    bg: 'bg-subject-cs/[0.08] hover:bg-subject-cs/[0.16]',
    text: 'text-subject-cs',
    bar: 'bg-subject-cs',
  },
  eng: {
    bg: 'bg-subject-eng/[0.08] hover:bg-subject-eng/[0.16]',
    text: 'text-subject-eng',
    bar: 'bg-subject-eng',
  },
};

export function getSubjectKey(name) {
  return SUBJECT_KEY[name] ?? 'cs';
}

export function SubjectCard({ subject, progressPercent = 0, chapterCount = 0 }) {
  const key = getSubjectKey(subject.name);
  const Icon = SUBJECT_ICON[key] ?? Code2;
  const style = STYLES[key];
  const pct = Math.max(0, Math.min(100, progressPercent));

  return (
    <Link
      to={`/subject/${subject.id}`}
      className={`group relative aspect-square flex flex-col rounded-2xl border border-border p-6 transition-[background-color,box-shadow,transform] duration-200 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${style.bg}`}
    >
      <Icon
        className={`h-10 w-10 ${style.text} transition-transform duration-200 group-hover:scale-110`}
        strokeWidth={1.5}
      />

      <div className="mt-auto">
        <h3 className="font-display text-2xl font-semibold tracking-tight text-ink leading-tight">
          {subject.name}
        </h3>
        {subject.name_ur && (
          <p
            className="mt-1 font-urdu text-base text-ink-muted"
            dir="rtl"
          >
            {subject.name_ur}
          </p>
        )}

        <div className="mt-4">
          <div
            className="relative h-1.5 w-full rounded-full bg-ink/10 overflow-hidden"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${subject.name} progress`}
          >
            <div
              className={`absolute inset-y-0 left-0 rounded-full ${style.bar} transition-[width] duration-500`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1">
              <BookOpen className="h-3 w-3" />
              {chapterCount} {chapterCount === 1 ? 'chapter' : 'chapters'}
            </span>
            <span>{pct}%</span>
          </div>
        </div>
      </div>

      <motion.span
        aria-hidden="true"
        className="absolute bottom-6 right-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink opacity-0 translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
      >
        Explore <ArrowRight className="h-4 w-4" />
      </motion.span>
    </Link>
  );
}

export function SubjectCardSkeleton() {
  return (
    <div className="aspect-square flex flex-col rounded-2xl border border-border bg-surface p-6 animate-pulse">
      <div className="h-10 w-10 rounded-lg bg-ink/5" />
      <div className="mt-auto">
        <div className="h-7 w-40 rounded bg-ink/5" />
        <div className="mt-2 h-4 w-24 rounded bg-ink/5" />
        <div className="mt-4 h-1.5 w-full rounded-full bg-ink/5" />
        <div className="mt-2 h-3 w-20 rounded bg-ink/5" />
      </div>
    </div>
  );
}

export default SubjectCard;
