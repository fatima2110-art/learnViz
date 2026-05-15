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
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { getSubjectTheme } from '@/components/content/SubjectCard';

const MAX_TILT = 3;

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

  const theme = getSubjectTheme(subjectName);
  const locked = topic.is_premium && !canView;
  const hasAnimation = !!topic.animation_json?.type
    && Array.isArray(topic.animation_json?.steps)
    && topic.animation_json.steps.length > 0;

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
        className={`group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${theme.ringFocus}`}
      >
        {/* Thumbnail with subject gradient */}
        <div
          className="relative aspect-video overflow-hidden"
          style={{ background: theme.gradient }}
        >
          {topic.thumbnail_url ? (
            <img
              src={topic.thumbnail_url}
              alt=""
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span
                aria-hidden="true"
                className="text-[5rem] leading-none opacity-30 drop-shadow-sm transition-transform duration-300 group-hover:scale-110"
              >
                {theme.emoji}
              </span>
            </div>
          )}

          {locked && (
            <>
              <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-700 shadow-md">
                  <Lock className="h-5 w-5" />
                </span>
              </div>
            </>
          )}

          {/* Premium top-right */}
          {topic.is_premium && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-1 text-xs font-bold text-amber-900 shadow-sm">
              <Sparkles className="h-3 w-3" /> Premium
            </span>
          )}

          {/* Animation chip top-right (when not premium) */}
          {!topic.is_premium && hasAnimation && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-rose-500 px-2 py-1 text-xs font-bold text-white shadow-sm">
              🎬 Animated
            </span>
          )}

          {/* Watched checkmark top-left */}
          {!locked && watched && (
            <span className="absolute left-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-emerald-600 shadow-sm">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          )}

          {/* Hover play affordance */}
          {!locked && !watched && variant === 'default' && (
            <span className="absolute left-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-rose-600 shadow-md opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <PlayCircle className="h-5 w-5" />
            </span>
          )}
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-display text-base font-semibold tracking-tight text-slate-800 leading-snug line-clamp-2">
            {topic.title}
          </h3>
          {topic.title_ur && (
            <p className="mt-0.5 font-urdu text-sm text-slate-500 line-clamp-1" dir="rtl">
              {topic.title_ur}
            </p>
          )}
          <div className="mt-auto flex items-center justify-between pt-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(topic.duration_secs)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              {watched && !locked && (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">Watched</span>
                </>
              )}
              {locked && (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span>Locked</span>
                </>
              )}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function TopicCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-card animate-pulse">
      <div className="aspect-video bg-slate-200" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="h-5 w-3/4 rounded bg-slate-200" />
        <div className="h-4 w-1/2 rounded bg-slate-200" />
        <div className="mt-auto flex items-center justify-between pt-4">
          <div className="h-3 w-12 rounded bg-slate-200" />
          <div className="h-3 w-16 rounded bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export default TopicCard;
