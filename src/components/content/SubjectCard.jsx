import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FlaskConical, Atom, Leaf, Triangle, Laptop, BookOpen, Film } from 'lucide-react';

/* Subject-name → semantic key */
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

export function getSubjectKey(name) {
  return SUBJECT_KEY[name] ?? 'cs';
}

/* Shared subject palette — imported by Dashboard, SubjectView, ChapterCard, TopicView,
   TopicCard. Each entry packages: gradient (for headers / banners), emoji (identity),
   light tints (chip/icon bubbles) and solid color (progress bars). */
export const SUBJECT_THEME = {
  chem: {
    gradient: 'linear-gradient(135deg, #FF6F00 0%, #FFB300 100%)',
    Icon: FlaskConical,
    iconBg: 'bg-orange-100',
    iconText: 'text-orange-700',
    chipBg: 'bg-orange-50',
    chipText: 'text-orange-700',
    chipBorder: 'border-orange-200',
    solid: '#FF6F00',
    progressBg: 'bg-orange-500',
    ringFocus: 'focus-visible:ring-orange-500',
  },
  phys: {
    gradient: 'linear-gradient(135deg, #1565C0 0%, #42A5F5 100%)',
    Icon: Atom,
    iconBg: 'bg-blue-100',
    iconText: 'text-blue-700',
    chipBg: 'bg-blue-50',
    chipText: 'text-blue-700',
    chipBorder: 'border-blue-200',
    solid: '#1565C0',
    progressBg: 'bg-blue-500',
    ringFocus: 'focus-visible:ring-blue-500',
  },
  bio: {
    gradient: 'linear-gradient(135deg, #2E7D32 0%, #66BB6A 100%)',
    Icon: Leaf,
    iconBg: 'bg-green-100',
    iconText: 'text-green-700',
    chipBg: 'bg-green-50',
    chipText: 'text-green-700',
    chipBorder: 'border-green-200',
    solid: '#2E7D32',
    progressBg: 'bg-green-500',
    ringFocus: 'focus-visible:ring-green-500',
  },
  math: {
    gradient: 'linear-gradient(135deg, #4527A0 0%, #9575CD 100%)',
    Icon: Triangle,
    iconBg: 'bg-purple-100',
    iconText: 'text-purple-700',
    chipBg: 'bg-purple-50',
    chipText: 'text-purple-700',
    chipBorder: 'border-purple-200',
    solid: '#4527A0',
    progressBg: 'bg-purple-500',
    ringFocus: 'focus-visible:ring-purple-500',
  },
  cs: {
    gradient: 'linear-gradient(135deg, #006064 0%, #26C6DA 100%)',
    Icon: Laptop,
    iconBg: 'bg-cyan-100',
    iconText: 'text-cyan-700',
    chipBg: 'bg-cyan-50',
    chipText: 'text-cyan-700',
    chipBorder: 'border-cyan-200',
    solid: '#006064',
    progressBg: 'bg-cyan-500',
    ringFocus: 'focus-visible:ring-cyan-500',
  },
  eng: {
    gradient: 'linear-gradient(135deg, #880E4F 0%, #F48FB1 100%)',
    Icon: BookOpen,
    iconBg: 'bg-pink-100',
    iconText: 'text-pink-700',
    chipBg: 'bg-pink-50',
    chipText: 'text-pink-700',
    chipBorder: 'border-pink-200',
    solid: '#880E4F',
    progressBg: 'bg-pink-500',
    ringFocus: 'focus-visible:ring-pink-500',
  },
};

export function getSubjectTheme(name) {
  return SUBJECT_THEME[getSubjectKey(name)] ?? SUBJECT_THEME.cs;
}

export function SubjectCard({
  subject,
  index = 0,
  progressPercent = 0,
  chapterCount = 0,
  topicCount = 0,
  animationCount = 0,
}) {
  const theme = getSubjectTheme(subject.name);
  const SubjectIcon = theme.Icon;
  const pct = Math.max(0, Math.min(100, progressPercent));

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        ease: [0.22, 1, 0.36, 1],
        delay: index * 0.06,
      }}
    >
      <Link
        to={`/subject/${subject.id}`}
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${theme.ringFocus}`}
      >
        {/* Gradient header */}
        <div
          className="relative h-28 overflow-hidden"
          style={{ background: theme.gradient }}
        >
          {/* Faded icon decoration */}
          <SubjectIcon
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 -bottom-3 h-24 w-24 text-white opacity-20 select-none"
            strokeWidth={1.4}
          />

          {/* Chapter count badge */}
          {chapterCount > 0 && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/25 backdrop-blur px-3 py-1 text-xs font-bold text-white">
              {chapterCount} {chapterCount === 1 ? 'chapter' : 'chapters'}
            </span>
          )}

          {/* Subject icon + name */}
          <div className="absolute bottom-3 left-4 flex items-center gap-2">
            <SubjectIcon className="h-6 w-6 text-white drop-shadow-sm" aria-hidden="true" strokeWidth={1.8} />
            <span className="font-display text-xl font-bold text-white drop-shadow-sm">
              {subject.name}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col p-5">
          {subject.description ? (
            <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed">
              {subject.description}
            </p>
          ) : (
            <p className="text-sm text-slate-400 italic">
              Class {subject.class_level} curriculum
            </p>
          )}

          {/* Bottom chips */}
          <div className="mt-auto pt-4 flex flex-wrap items-center gap-2">
            {topicCount > 0 && (
              <span className={`inline-flex items-center gap-1 rounded-full ${theme.chipBg} ${theme.chipText} px-2.5 py-1 text-xs font-semibold border ${theme.chipBorder}`}>
                <BookOpen className="h-3 w-3" /> {topicCount} {topicCount === 1 ? 'topic' : 'topics'}
              </span>
            )}
            {animationCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700">
                <Film className="h-3 w-3" /> {animationCount} {animationCount === 1 ? 'animation' : 'animations'}
              </span>
            )}
            <span
              className="ml-auto inline-flex items-center gap-1 text-sm font-bold tabular-nums"
              style={{ color: theme.solid }}
            >
              {pct}% <span aria-hidden="true">→</span>
            </span>
          </div>
        </div>

        {/* Subject-gradient progress bar at bottom edge */}
        <div
          className="h-[3px] w-full bg-slate-100"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${subject.name} progress`}
        >
          <div
            className="h-full transition-[width] duration-500"
            style={{ width: `${pct}%`, background: theme.gradient }}
          />
        </div>
      </Link>
    </motion.div>
  );
}

export function SubjectCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-card">
      <div className="h-28 bg-slate-200 animate-pulse" />
      <div className="p-5 animate-pulse">
        <div className="h-4 w-full rounded bg-slate-200" />
        <div className="mt-2 h-4 w-3/4 rounded bg-slate-200" />
        <div className="mt-5 flex gap-2">
          <div className="h-6 w-24 rounded-full bg-slate-200" />
          <div className="h-6 w-28 rounded-full bg-slate-200" />
        </div>
      </div>
      <div className="h-[3px] w-full bg-slate-100" />
    </div>
  );
}

export default SubjectCard;
