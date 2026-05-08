import { motion } from 'framer-motion';
import {
  BookOpen,
  Clock,
  Flame,
  CheckCircle2,
  PlayCircle,
  ArrowDown,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Badge } from '@/components/ui/Badge';
import { useSubjects } from '@/hooks/useSubjects';
import { SubjectCard, SubjectCardSkeleton } from '@/components/content/SubjectCard';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const STATS = [
  { key: 'watched', label: 'Topics watched', value: 0, suffix: '', Icon: PlayCircle, tint: 'math' },
  { key: 'time', label: 'Time spent', value: 0, suffix: ' hrs', Icon: Clock, tint: 'bio' },
  { key: 'streak', label: 'Current streak', value: 0, suffix: ' days', Icon: Flame, tint: 'chem' },
  { key: 'completion', label: 'Completion', value: 0, suffix: '%', Icon: CheckCircle2, tint: 'phys' },
];

const STAT_TINT = {
  math: { bg: 'bg-subject-math/10', text: 'text-subject-math' },
  bio: { bg: 'bg-subject-bio/10', text: 'text-subject-bio' },
  chem: { bg: 'bg-subject-chem/10', text: 'text-subject-chem' },
  phys: { bg: 'bg-subject-phys/10', text: 'text-subject-phys' },
};

function StatCard({ stat }) {
  const t = STAT_TINT[stat.tint];
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
      <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${t.bg} ${t.text}`}>
        <stat.Icon className="h-5 w-5" />
      </div>
      <p className="mt-4 font-display text-3xl font-bold tracking-tight text-ink">
        {stat.value}
        <span className="text-base font-normal text-ink-muted">{stat.suffix}</span>
      </p>
      <p className="mt-1 text-sm text-ink-muted">{stat.label}</p>
    </div>
  );
}

function StatsStrip() {
  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {STATS.map((s) => (
        <StatCard key={s.key} stat={s} />
      ))}
    </section>
  );
}

function ContinueLearningEmpty() {
  function scrollToSubjects() {
    const el = document.getElementById('subjects');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  return (
    <div className="flex min-w-[280px] flex-col rounded-2xl border border-dashed border-border bg-surface p-6">
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
        <PlayCircle className="h-5 w-5" />
      </div>
      <p className="mt-4 font-display text-base font-semibold tracking-tight text-ink">
        Nothing in progress
      </p>
      <p className="mt-1 text-sm text-ink-muted">
        Start your first topic to see it here.
      </p>
      <button
        type="button"
        onClick={scrollToSubjects}
        className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-medium text-accent hover:underline underline-offset-2"
      >
        Browse subjects <ArrowDown className="h-4 w-4" />
      </button>
    </div>
  );
}

function ContinueLearning() {
  return (
    <section className="mb-12">
      <h2 className="mb-4 font-display text-xl font-semibold tracking-tight text-ink">
        Continue Learning
      </h2>
      <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1">
        <ContinueLearningEmpty />
      </div>
    </section>
  );
}

const cardEnter = {
  hidden: { opacity: 0, y: 12 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: i * 0.06 },
  }),
};

function YourSubjects() {
  const { subjects, loading, classLevel } = useSubjects();

  return (
    <section id="subjects" className="mb-12 scroll-mt-24">
      <div className="mb-4 flex items-center gap-3">
        <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
          Your Subjects
        </h2>
        {classLevel && <Badge variant="subtle">Class {classLevel}</Badge>}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SubjectCardSkeleton key={i} />
          ))}
        </div>
      ) : subjects.length === 0 ? (
        <div className="rounded-3xl border border-border bg-surface p-12 text-center">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent">
            <BookOpen className="h-7 w-7" />
          </div>
          <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
            Your subjects are being prepared
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            Check back soon — we're loading the syllabus for your class.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject, i) => (
            <motion.div
              key={subject.id}
              custom={i}
              variants={cardEnter}
              initial="hidden"
              animate="visible"
            >
              <SubjectCard subject={subject} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}

function RecentActivity() {
  return (
    <section>
      <h2 className="mb-4 font-display text-xl font-semibold tracking-tight text-ink">
        Recent Activity
      </h2>
      <div className="rounded-2xl border border-border bg-surface p-8 text-center">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-ink/5 text-ink-muted">
          <Clock className="h-6 w-6" />
        </div>
        <p className="mt-4 font-display text-base font-semibold tracking-tight text-ink">
          Your activity will appear here
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          Watched topics, completions, and streaks land in this feed.
        </p>
      </div>
    </section>
  );
}

export default function Dashboard() {
  const profile = useAuthStore((s) => s.profile);
  const firstName = profile?.full_name?.split(' ')[0] ?? 'there';
  const greeting = getGreeting();

  return (
    <div>
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8"
      >
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {greeting}, {firstName}
        </h1>
        <p className="mt-2 text-base text-ink-muted">
          {profile?.class_level
            ? `Class ${profile.class_level} — let's continue learning.`
            : "Let's continue learning."}
        </p>
      </motion.header>

      <div className="mb-12">
        <StatsStrip />
      </div>

      <ContinueLearning />
      <YourSubjects />
      <RecentActivity />
    </div>
  );
}
