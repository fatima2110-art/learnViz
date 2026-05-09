import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Clock,
  Flame,
  CheckCircle2,
  PlayCircle,
  ArrowDown,
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useSubjects } from '@/hooks/useSubjects';
import { useProgress } from '@/hooks/useProgress';

import { getChaptersBySubjects } from '@/lib/queries/chapters';
import { getTopicIdsByChapters } from '@/lib/queries/progress';
import { Badge } from '@/components/ui/Badge';
import { SubjectCard, SubjectCardSkeleton } from '@/components/content/SubjectCard';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const STAT_TINT = {
  math: { bg: 'bg-subject-math/10', text: 'text-subject-math' },
  bio: { bg: 'bg-subject-bio/10', text: 'text-subject-bio' },
  chem: { bg: 'bg-subject-chem/10', text: 'text-subject-chem' },
  phys: { bg: 'bg-subject-phys/10', text: 'text-subject-phys' },
};

function StatCard({ Icon, label, value, suffix, tint, loading }) {
  const t = STAT_TINT[tint];
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
      <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${t.bg} ${t.text}`}>
        <Icon className="h-5 w-5" />
      </div>
      {loading ? (
        <div className="mt-4 animate-pulse space-y-2">
          <div className="h-8 w-16 rounded bg-ink/5" />
          <div className="h-4 w-24 rounded bg-ink/5" />
        </div>
      ) : (
        <>
          <p className="mt-4 font-display text-3xl font-bold tracking-tight text-ink">
            {value}
            <span className="text-base font-normal text-ink-muted">{suffix}</span>
          </p>
          <p className="mt-1 text-sm text-ink-muted">{label}</p>
        </>
      )}
    </div>
  );
}

function StatsStrip({ watched, completionPct, loading }) {
  const stats = [
    { key: 'watched', label: 'Topics watched', value: watched, suffix: '', Icon: PlayCircle, tint: 'math' },
    { key: 'time', label: 'Time spent', value: 0, suffix: ' hrs', Icon: Clock, tint: 'bio' },
    { key: 'streak', label: 'Current streak', value: 0, suffix: ' days', Icon: Flame, tint: 'chem' },
    { key: 'completion', label: 'Completion', value: completionPct, suffix: '%', Icon: CheckCircle2, tint: 'phys' },
  ];
  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((s) => (
        <StatCard key={s.key} {...s} loading={loading} />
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

function YourSubjects({ subjects, subjectsLoading, bySubject, progressLoading }) {
  const classLevel = useAuthStore((s) => s.profile?.class_level ?? null);

  return (
    <section id="subjects" className="mb-12 scroll-mt-24">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mb-5 flex items-center gap-3"
      >
        <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
          Your Subjects
        </h2>
        {classLevel && (
          <Badge variant="subtle">
            <Sparkles className="h-3 w-3" /> Class {classLevel}
          </Badge>
        )}
      </motion.div>

      {subjectsLoading ? (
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
          {subjects.map((subject, i) => {
            const stats = bySubject[subject.id];
            const pct = stats && stats.total > 0
              ? Math.round((stats.watched / stats.total) * 100)
              : 0;
            return (
              <SubjectCard
                key={subject.id}
                subject={subject}
                index={i}
                progressPercent={progressLoading ? 0 : pct}
                chapterCount={stats?.chapterCount ?? 0}
              />
            );
          })}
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

  const { subjects, loading: subjectsLoading } = useSubjects();
  const { progressMap, loading: progressLoading } = useProgress();

  // topology: subject + chapter → topic ID mapping (for progress %)
  const [topology, setTopology] = useState(null);
  const [topologyLoading, setTopologyLoading] = useState(true);

  useEffect(() => {
    if (!subjects.length) {
      setTopologyLoading(false);
      return;
    }
    let cancelled = false;
    setTopologyLoading(true);

    const subjectIds = subjects.map((s) => s.id);
    getChaptersBySubjects(subjectIds).then(({ data: chapters }) => {
      if (cancelled) return;
      if (!chapters?.length) {
        setTopology({ topicMeta: [], chaptersBySubject: {} });
        setTopologyLoading(false);
        return;
      }

      // build subject → chapters count for card subtitle
      const chaptersBySubject = {};
      chapters.forEach((c) => {
        chaptersBySubject[c.subject_id] = (chaptersBySubject[c.subject_id] ?? 0) + 1;
      });

      const chapterIds = chapters.map((c) => c.id);
      const chapterToSubject = {};
      chapters.forEach((c) => { chapterToSubject[c.id] = c.subject_id; });

      getTopicIdsByChapters(chapterIds).then(({ data: topicRows }) => {
        if (cancelled) return;
        const topicMeta = (topicRows ?? []).map((t) => ({
          id: t.id,
          subjectId: chapterToSubject[t.chapter_id],
        }));
        setTopology({ topicMeta, chaptersBySubject });
        setTopologyLoading(false);
      });
    });

    return () => { cancelled = true; };
  }, [subjects]);

  // Derived: per-subject { total, watched, chapterCount }
  const bySubject = useMemo(() => {
    if (!topology) return {};
    const result = {};
    subjects.forEach((s) => {
      result[s.id] = {
        total: 0,
        watched: 0,
        chapterCount: topology.chaptersBySubject[s.id] ?? 0,
      };
    });
    topology.topicMeta.forEach(({ id, subjectId }) => {
      if (!result[subjectId]) return;
      result[subjectId].total++;
      if (progressMap[id]?.watched) result[subjectId].watched++;
    });
    return result;
  }, [topology, progressMap, subjects]);

  const totalWatched = useMemo(
    () => Object.values(progressMap).filter((r) => r.watched).length,
    [progressMap],
  );

  const totalTopics = topology?.topicMeta.length ?? 0;
  const completionPct = totalTopics > 0 ? Math.round((totalWatched / totalTopics) * 100) : 0;

  const statsLoading = progressLoading || topologyLoading;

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
        <StatsStrip
          watched={totalWatched}
          completionPct={completionPct}
          loading={statsLoading}
        />
      </div>

      <ContinueLearning />
      <YourSubjects
        subjects={subjects}
        subjectsLoading={subjectsLoading}
        bySubject={bySubject}
        progressLoading={statsLoading}
      />
      <RecentActivity />
    </div>
  );
}
