import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import {
  Clock,
  Lock,
  CheckCircle2,
  Calculator,
  Sprout,
  FlaskConical,
  Atom,
  Code2,
  BookType,
  PlayCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { getSubjectKey } from '@/components/content/SubjectCard';

const SUBJECT_ICON = {
  math: Calculator,
  bio: Sprout,
  chem: FlaskConical,
  phys: Atom,
  cs: Code2,
  eng: BookType,
};

const THUMB_GRADIENT = {
  math: 'from-subject-math/25 to-subject-math/[0.05]',
  bio: 'from-subject-bio/25 to-subject-bio/[0.05]',
  chem: 'from-subject-chem/25 to-subject-chem/[0.05]',
  phys: 'from-subject-phys/25 to-subject-phys/[0.05]',
  cs: 'from-subject-cs/25 to-subject-cs/[0.05]',
  eng: 'from-subject-eng/25 to-subject-eng/[0.05]',
};

const ICON_TINT = {
  math: 'text-subject-math',
  bio: 'text-subject-bio',
  chem: 'text-subject-chem',
  phys: 'text-subject-phys',
  cs: 'text-subject-cs',
  eng: 'text-subject-eng',
};

const MAX_TILT = 4;

function formatDuration(secs) {
  if (!secs || secs <= 0) return '— min';
  const minutes = Math.max(1, Math.round(secs / 60));
  return `${minutes} min`;
}

export function TopicCard({
  topic,
  subjectName,
  watched = false,
  canView = true,
  variant = 'default',
}) {
  const reduced = useReducedMotion();
  const ref = useRef(null);

  const mvX = useMotionValue(0);
  const mvY = useMotionValue(0);
  const springX = useSpring(mvX, { stiffness: 200, damping: 20 });
  const springY = useSpring(mvY, { stiffness: 200, damping: 20 });
  const rotateX = useTransform(springY, [-0.5, 0.5], [MAX_TILT, -MAX_TILT]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-MAX_TILT, MAX_TILT]);

  function onMove(e) {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mvX.set((e.clientX - rect.left) / rect.width - 0.5);
    mvY.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function onLeave() {
    mvX.set(0);
    mvY.set(0);
  }

  const key = getSubjectKey(subjectName);
  const Icon = SUBJECT_ICON[key] ?? Code2;
  const gradient = THUMB_GRADIENT[key] ?? THUMB_GRADIENT.cs;
  const iconColor = ICON_TINT[key] ?? ICON_TINT.cs;

  const locked = topic.is_premium && !canView;

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={
        reduced
          ? undefined
          : { rotateX, rotateY, transformPerspective: 1000, transformStyle: 'preserve-3d' }
      }
      className="h-full"
    >
      <Link
        to={`/topic/${topic.id}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-soft transition-shadow duration-200 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
      >
        {/* Thumbnail */}
        <div className="relative aspect-video overflow-hidden">
          {topic.thumbnail_url ? (
            <img
              src={topic.thumbnail_url}
              alt=""
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div
              className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${gradient} transition-transform duration-300 group-hover:scale-[1.02]`}
            >
              <Icon className={`h-12 w-12 ${iconColor} opacity-50`} strokeWidth={1.4} />
            </div>
          )}

          {locked && (
            <>
              <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface/95 text-ink shadow-soft">
                  <Lock className="h-5 w-5" />
                </span>
              </div>
            </>
          )}

          {topic.is_premium && (
            <span className="absolute right-3 top-3">
              <Badge variant="premium">Premium</Badge>
            </span>
          )}

          {!locked && watched && (
            <span className="absolute left-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-surface/95 text-premium shadow-soft">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          )}

          {!locked && !watched && variant === 'default' && (
            <span className="absolute left-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface/95 text-ink shadow-soft opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <PlayCircle className="h-5 w-5" />
            </span>
          )}
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-display text-lg font-semibold tracking-tight text-ink leading-snug line-clamp-2">
            {topic.title}
          </h3>
          {topic.title_ur && (
            <p className="mt-0.5 font-urdu text-sm text-ink-muted line-clamp-1" dir="rtl">
              {topic.title_ur}
            </p>
          )}
          <div className="mt-auto flex items-center justify-between pt-4 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(topic.duration_secs)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              {watched && !locked && (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-premium" />
                  <span className="text-premium">Watched</span>
                </>
              )}
              {locked && <Lock className="h-3.5 w-3.5" />}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function TopicCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface animate-pulse">
      <div className="aspect-video bg-ink/5" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="h-5 w-3/4 rounded bg-ink/5" />
        <div className="h-4 w-1/2 rounded bg-ink/5" />
        <div className="mt-auto flex items-center justify-between pt-4">
          <div className="h-3 w-12 rounded bg-ink/5" />
          <div className="h-3 w-16 rounded bg-ink/5" />
        </div>
      </div>
    </div>
  );
}

export default TopicCard;
