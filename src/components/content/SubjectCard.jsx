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

const FALLBACK_HEX = '#3B5BDB'; // accent

export function getSubjectKey(name) {
  return SUBJECT_KEY[name] ?? 'cs';
}

/* Convert "#RRGGBB" → "rgba(r, g, b, a)". Tolerates short hex and bad input. */
function hexToRgba(hex, alpha) {
  const cleaned = (hex ?? '').replace('#', '').trim();
  let r = 0;
  let g = 0;
  let b = 0;
  if (cleaned.length === 6) {
    r = parseInt(cleaned.slice(0, 2), 16);
    g = parseInt(cleaned.slice(2, 4), 16);
    b = parseInt(cleaned.slice(4, 6), 16);
  } else if (cleaned.length === 3) {
    r = parseInt(cleaned[0] + cleaned[0], 16);
    g = parseInt(cleaned[1] + cleaned[1], 16);
    b = parseInt(cleaned[2] + cleaned[2], 16);
  }
  if ([r, g, b].some(Number.isNaN)) return `rgba(59, 91, 219, ${alpha})`;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/* Animate the Link itself — no wrapper motion.div. This avoids the variant-
   resolution edge case that left cards stuck at opacity:0, and it lets us
   `whileHover` the background tint smoothly via framer instead of a Tailwind
   hover: class swap. */
const MotionLink = motion.create(Link);

export function SubjectCard({
  subject,
  index = 0,
  progressPercent = 0,
  chapterCount = 0,
}) {
  const key = getSubjectKey(subject.name);
  const Icon = SUBJECT_ICON[key] ?? Code2;
  const hex = subject.color_hex || FALLBACK_HEX;
  const bgIdle = hexToRgba(hex, 0.08);
  const bgHover = hexToRgba(hex, 0.16);
  const pct = Math.max(0, Math.min(100, progressPercent));

  return (
    <MotionLink
      to={`/subject/${subject.id}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1],
        delay: index * 0.06,
      }}
      whileHover={{
        y: -4,
        backgroundColor: bgHover,
        transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
      }}
      whileTap={{ scale: 0.985 }}
      style={{ backgroundColor: bgIdle }}
      className="group relative flex aspect-square w-full flex-col overflow-hidden rounded-2xl border border-border p-6 shadow-soft transition-shadow duration-200 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
    >
      {/* Top — icon */}
      <motion.div
        whileHover={{ rotate: -4, scale: 1.1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 18 }}
        className="inline-flex h-12 w-12 items-center justify-center rounded-xl"
        style={{ backgroundColor: hexToRgba(hex, 0.15), color: hex }}
      >
        <Icon className="h-7 w-7" strokeWidth={1.6} />
      </motion.div>

      {/* Middle — title + urdu + description (description visible at sm+ to
          avoid cramping inside aspect-square at the smallest grid widths). */}
      <div className="mt-auto">
        <h3 className="font-display text-2xl font-semibold tracking-tight text-ink leading-tight">
          {subject.name}
        </h3>
        {subject.name_ur && (
          <p className="mt-1 font-urdu text-base text-ink-muted" dir="rtl">
            {subject.name_ur}
          </p>
        )}
        {subject.description && (
          <p className="mt-2 hidden text-sm text-ink-muted line-clamp-2 sm:block">
            {subject.description}
          </p>
        )}

        {/* Bottom — progress bar */}
        <div className="mt-4">
          <div
            className="relative h-1.5 w-full overflow-hidden rounded-full bg-ink/10"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${subject.name} progress`}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{
                duration: 0.8,
                ease: [0.22, 1, 0.36, 1],
                delay: index * 0.06 + 0.25,
              }}
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ backgroundColor: hex }}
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

      {/* Hover affordance — slides in from the right. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 right-5 inline-flex translate-x-2 items-center gap-1.5 text-sm font-medium text-ink opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
      >
        Explore <ArrowRight className="h-4 w-4" />
      </span>
    </MotionLink>
  );
}

export function SubjectCardSkeleton() {
  return (
    <div className="flex aspect-square w-full flex-col rounded-2xl border border-border bg-surface p-6 animate-pulse">
      <div className="h-12 w-12 rounded-xl bg-ink/5" />
      <div className="mt-auto">
        <div className="h-7 w-40 rounded bg-ink/5" />
        <div className="mt-2 h-4 w-24 rounded bg-ink/5" />
        <div className="mt-3 h-3 w-full rounded bg-ink/5" />
        <div className="mt-1 h-3 w-3/4 rounded bg-ink/5" />
        <div className="mt-4 h-1.5 w-full rounded-full bg-ink/5" />
        <div className="mt-2 h-3 w-20 rounded bg-ink/5" />
      </div>
    </div>
  );
}

export default SubjectCard;
