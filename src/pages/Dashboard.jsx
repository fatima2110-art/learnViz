import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Clock,
  Flame,
  CheckCircle2,
  PlayCircle,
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

// Each stat card gets its own personality: left border, soft-tinted icon bubble.
const STAT_THEMES = {
  watched: {
    border: 'border-l-blue-400',
    iconBg: 'bg-blue-50',
    iconText: 'text-blue-600',
  },
  time: {
    border: 'border-l-green-400',
    iconBg: 'bg-green-50',
    iconText: 'text-green-600',
  },
  streak: {
    border: 'border-l-orange-400',
    iconBg: 'bg-orange-50',
    iconText: 'text-orange-600',
  },
  completion: {
    border: 'border-l-purple-400',
    iconBg: 'bg-purple-50',
    iconText: 'text-purple-600',
  },
};

function StatCard({ Icon, label, value, suffix, themeKey, loading }) {
  const t = STAT_THEMES[themeKey] ?? STAT_THEMES.watched;
  return (
    <div className={`rounded-2xl bg-white p-5 shadow-card border-l-4 ${t.border}`}>
      <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${t.iconBg} ${t.iconText}`}>
        <Icon className="h-5 w-5" />
      </div>
      {loading ? (
        <div className="mt-4 animate-pulse space-y-2">
          <div className="h-8 w-16 rounded bg-slate-200" />
          <div className="h-4 w-24 rounded bg-slate-200" />
        </div>
      ) : (
        <>
          <p className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-800">
            {value}
            <span className="text-base font-normal text-slate-400">{suffix}</span>
          </p>
          <p className="mt-1 text-sm text-slate-500">{label}</p>
        </>
      )}
    </div>
  );
}

function StatsStrip({ watched, completionPct, loading }) {
  const stats = [
    { key: 'watched', label: 'Topics watched', value: watched, suffix: '', Icon: PlayCircle, themeKey: 'watched' },
    { key: 'time', label: 'Time spent', value: 0, suffix: ' hrs', Icon: Clock, themeKey: 'time' },
    { key: 'streak', label: 'Current streak', value: 0, suffix: ' days', Icon: Flame, themeKey: 'streak' },
    { key: 'completion', label: 'Completion', value: completionPct, suffix: '%', Icon: CheckCircle2, themeKey: 'completion' },
  ];
  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((s) => (
        <StatCard key={s.key} {...s} loading={loading} />
      ))}
    </section>
  );
}

function YourSubjects({ subjects, subjectsLoading, bySubject, progressLoading }) {
  const classLevel = useAuthStore((s) => s.profile?.class_level ?? null);

  return (
    <section id="subjects" className="scroll-mt-24">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mb-5 flex items-center gap-3"
      >
        <h2 className="font-display text-xl font-bold tracking-tight text-slate-800">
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
        <div className="rounded-2xl bg-white p-12 text-center shadow-card">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <BookOpen className="h-7 w-7" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-slate-800">
            Your subjects are being prepared
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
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
                topicCount={stats?.total ?? 0}
              />
            );
          })}
        </div>
      )}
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
    <div className="space-y-10">
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">
          {greeting}, {firstName} <span aria-hidden="true">👋</span>
        </h1>
        <p className="mt-2 text-base text-slate-500">Ready to learn something new today?</p>
      </motion.header>

      <StatsStrip
        watched={totalWatched}
        completionPct={completionPct}
        loading={statsLoading}
      />

      <YourSubjects
        subjects={subjects}
        subjectsLoading={subjectsLoading}
        bySubject={bySubject}
        progressLoading={statsLoading}
      />
    </div>
  );
}
