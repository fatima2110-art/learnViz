import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  BookOpen,
  Library,
  Trophy,
  Flame,
  Repeat,
  CheckCircle2,
  ShieldCheck,
  FlaskConical,
  Atom,
  Leaf,
  Triangle,
  Check,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/i18n/LanguageProvider';

const SUBJECT_TOTALS = {
  Chemistry: 82,
  Physics: 68,
  Biology: 75,
  Mathematics: 88,
};

const SUBJECT_COLORS = {
  Chemistry:   { bar: 'linear-gradient(90deg,#A78BFA,#C4B5FD)', bg: '#F0EDFF', text: '#5B3FA0', Icon: FlaskConical },
  Physics:     { bar: 'linear-gradient(90deg,#FCA5A5,#F87171)', bg: '#FFF5F0', text: '#A04030', Icon: Atom },
  Biology:     { bar: 'linear-gradient(90deg,#6EE7B7,#34D399)', bg: '#E8F8F0', text: '#276649', Icon: Leaf },
  Mathematics: { bar: 'linear-gradient(90deg,#93C5FD,#60A5FA)', bg: '#F0F8FF', text: '#2A5A8A', Icon: Triangle },
};

function dayKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function calculateStreak(progress) {
  if (!progress.length) return 0;
  const days = new Set(progress.map((p) => dayKey(p.created_at)));
  let streak = 0;
  const cursor = new Date();
  if (!days.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(dayKey(cursor))) return 0;
  }
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function StatCard({ Icon, value, label, color }) {
  return (
    <div
      style={{
        background: 'white',
        border: '1.5px solid #EDEDF5',
        borderRadius: '16px',
        padding: '18px 20px',
      }}
    >
      <Icon size={22} color={color ?? '#7B5EA7'} strokeWidth={2} style={{ marginBottom: '6px' }} />
      <div style={{ fontSize: '24px', fontWeight: 800, color: '#2D2B55', lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '4px', fontWeight: 600 }}>
        {label}
      </div>
    </div>
  );
}

function EmptyState() {
  const { t } = useLanguage();
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-3xl border border-border bg-surface p-12 text-center"
    >
      <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 text-accent">
        <TrendingUp className="h-8 w-8" />
      </div>
      <h2 className="mt-6 font-display text-2xl font-semibold tracking-tight text-ink">
        {t('progress.emptyTitle')}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
        {t('progress.emptyBody')}
      </p>
      <Link to="/dashboard" className="mt-6 inline-block">
        <Button variant="primary" size="md">
          <BookOpen className="h-4 w-4" /> {t('progress.browseSubjects')}
        </Button>
      </Link>
    </motion.section>
  );
}

export default function Progress() {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const { t } = useLanguage();

  const [progress, setProgress] = useState([]);
  const [visitCount, setVisitCount] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || profile?.role === 'admin') {
      setLoading(false);
      return;
    }

    let cancelled = false;
    async function fetchAll() {
      setLoading(true);

      const progressPromise = supabase
        .from('user_progress')
        .select(`
          id, watched, completed_at, created_at, watch_count,
          topics (
            id, title, animation_type, order_index,
            chapters (
              id, title, title_ur, order_index,
              subjects ( id, name )
            )
          )
        `)
        .eq('user_id', user.id)
        .eq('watched', true)
        .order('created_at', { ascending: false });

      const analyticsPromise = supabase
        .from('analytics_events')
        .select('topic_id, topics ( id, title )')
        .eq('user_id', user.id)
        .eq('event_type', 'topic_view');

      const [progressRes, analyticsRes] = await Promise.all([
        progressPromise,
        analyticsPromise,
      ]);

      if (cancelled) return;

      if (progressRes.error) {
        console.error('[progress] fetch failed:', progressRes.error.message);
      }
      setProgress(progressRes.data ?? []);

      const counts = {};
      if (!analyticsRes.error && analyticsRes.data?.length) {
        for (const e of analyticsRes.data) {
          const title = e.topics?.title;
          if (!title) continue;
          counts[title] = (counts[title] ?? 0) + 1;
        }
      }
      setVisitCount(counts);
      setLoading(false);
    }

    fetchAll();
    return () => {
      cancelled = true;
    };
  }, [user, profile?.role]);

  const stats = useMemo(() => {
    const completedTopics = progress.length;

    const subjectMap = {};
    const chapterMap = {};
    for (const p of progress) {
      const subjName = p.topics?.chapters?.subjects?.name;
      if (subjName) subjectMap[subjName] = (subjectMap[subjName] ?? 0) + 1;

      const ch = p.topics?.chapters;
      if (ch?.id) {
        if (!chapterMap[ch.id]) {
          chapterMap[ch.id] = {
            id: ch.id,
            title: ch.title,
            title_ur: ch.title_ur,
            subject: subjName,
            topics: [],
          };
        }
        if (p.topics?.title) chapterMap[ch.id].topics.push(p.topics.title);
      }
    }

    const subjectEntries = Object.entries(subjectMap).sort(([, a], [, b]) => b - a);
    const topSubject = subjectEntries[0]?.[0] ?? '—';
    const completedChapters = Object.keys(chapterMap).length;
    const streak = calculateStreak(progress);

    const fallbackRevisited = progress
      .filter((p) => (p.watch_count ?? 0) > 1 && p.topics?.title)
      .map((p) => [p.topics.title, p.watch_count])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      completedTopics,
      completedChapters,
      topSubject,
      streak,
      subjectMap,
      chapterMap,
      fallbackRevisited,
    };
  }, [progress]);

  const mostVisited = useMemo(() => {
    const entries = Object.entries(visitCount);
    if (entries.length) {
      return entries.sort(([, a], [, b]) => b - a).slice(0, 5);
    }
    return stats.fallbackRevisited;
  }, [visitCount, stats.fallbackRevisited]);

  if (profile?.role === 'admin') {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <ShieldCheck size={48} color="#7B5EA7" style={{ marginBottom: '16px', display: 'inline-block' }} />
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#2D2B55', marginBottom: '8px' }}>
          {t('progress.adminTitle')}
        </h2>
        <p style={{ color: '#9CA3AF', fontSize: '14px', marginBottom: '24px' }}>
          {t('progress.adminMsg')}
        </p>
        <Link
          to="/admin"
          style={{
            background: '#F0EDFF',
            color: '#7B5EA7',
            padding: '10px 24px',
            borderRadius: '12px',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '13px',
            display: 'inline-block',
          }}
        >
          {t('progress.goToAdmin')}
        </Link>
      </div>
    );
  }

  const header = (
    <header className="mb-8">
      <p className="text-xs uppercase tracking-[0.18em] text-accent font-medium">
        {t('progress.eyebrow')}
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        {t('progress.title')}
      </h1>
      <p className="mt-2 text-base text-ink-muted">
        {t('progress.subtitle')}
      </p>
    </header>
  );

  if (loading) {
    return (
      <div>
        {header}
        <div
          style={{
            background: 'white',
            border: '1.5px solid #EDEDF5',
            borderRadius: '20px',
            padding: '60px',
            textAlign: 'center',
            color: '#9CA3AF',
            fontSize: '14px',
          }}
        >
          {t('progress.loading')}
        </div>
      </div>
    );
  }

  if (!progress.length) {
    return (
      <div>
        {header}
        <EmptyState />
      </div>
    );
  }

  const subjectsWithData = Object.entries(stats.subjectMap).sort(
    ([, a], [, b]) => b - a,
  );
  const chapters = Object.values(stats.chapterMap);

  return (
    <div>
      {header}

      {/* Section 1 — Summary stats */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '14px',
          marginBottom: '32px',
        }}
      >
        <StatCard Icon={CheckCircle2} color="#3A9E6E" value={stats.completedTopics} label={t('progress.topicsCompleted')} />
        <StatCard Icon={Library}      color="#7B5EA7" value={stats.completedChapters} label={t('progress.chaptersCovered')} />
        <StatCard Icon={Trophy}       color="#F59E0B" value={stats.topSubject} label={t('progress.topSubject')} />
        <StatCard Icon={Flame}        color="#EF4444" value={stats.streak} label={t('progress.dayStreak')} />
      </motion.section>

      {/* Section 2 — Subject progress bars */}
      <section style={{ marginBottom: '32px' }}>
        <h3
          style={{
            fontWeight: 700,
            fontSize: '15px',
            color: '#2D2B55',
            marginBottom: '12px',
          }}
        >
          {t('progress.bySubject')}
        </h3>
        {subjectsWithData.map(([name, count]) => {
          const total = SUBJECT_TOTALS[name] ?? 100;
          const pct = Math.min(100, Math.round((count / total) * 100));
          const palette = SUBJECT_COLORS[name];
          return (
            <div
              key={name}
              style={{
                background: 'white',
                border: '1.5px solid #EDEDF5',
                borderRadius: '14px',
                padding: '16px 20px',
                marginBottom: '10px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                }}
              >
                <span style={{ fontWeight: 700, color: palette?.text ?? '#2D2B55' }}>
                  {name}
                </span>
                <span style={{ fontSize: '13px', color: '#9CA3AF' }}>
                  {t('progress.topicsCountFraction', { w: count, t: total, p: pct })}
                </span>
              </div>
              <div
                style={{
                  height: '8px',
                  background: '#F3F4F6',
                  borderRadius: '999px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    borderRadius: '999px',
                    background: palette?.bar ?? 'linear-gradient(90deg,#A78BFA,#C4B5FD)',
                    width: `${pct}%`,
                    transition: 'width 0.8s ease',
                  }}
                />
              </div>
            </div>
          );
        })}
      </section>

      {/* Section 3 — Chapters covered */}
      <section style={{ marginBottom: '32px' }}>
        <h3
          style={{
            fontWeight: 700,
            fontSize: '15px',
            color: '#2D2B55',
            marginBottom: '12px',
          }}
        >
          {t('progress.chaptersDoneHeading')}
        </h3>
        {chapters.map((ch) => {
          const palette = SUBJECT_COLORS[ch.subject];
          const SubjectIcon = palette?.Icon ?? BookOpen;
          return (
            <div
              key={ch.id}
              style={{
                background: 'white',
                border: '1.5px solid #EDEDF5',
                borderRadius: '14px',
                padding: '14px 18px',
                marginBottom: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: palette?.bg ?? '#F0EDFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <SubjectIcon size={18} color={palette?.text ?? '#5B3FA0'} strokeWidth={1.8} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 700,
                    color: '#1A1A2E',
                    fontSize: '14px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {ch.title}
                </div>
                <div style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '2px' }}>
                  {t('progress.subjectAndCount', {
                    subject: ch.subject ?? t('profile.subjectLabel'),
                    n: ch.topics.length,
                  })}
                </div>
              </div>
              <span
                style={{
                  background: '#EDFFF5',
                  color: '#276649',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '999px',
                  flexShrink: 0,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Check size={12} strokeWidth={3} /> {ch.topics.length}
              </span>
            </div>
          );
        })}
      </section>

      {/* Section 4 — Topics you revisited most */}
      {mostVisited.length > 0 && (
        <section style={{ marginBottom: '24px' }}>
          <h3
            style={{
              fontWeight: 700,
              fontSize: '15px',
              color: '#2D2B55',
              marginBottom: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Repeat size={16} /> {t('progress.revisited')}
          </h3>
          <p style={{ fontSize: '12px', color: '#9CA3AF', marginBottom: '12px' }}>
            {t('progress.revisitedDesc')}
          </p>
          {mostVisited.map(([title, count]) => (
            <div
              key={title}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                background: '#FFF5F0',
                border: '1.5px solid #FFD8C8',
                borderRadius: '12px',
                marginBottom: '6px',
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#A04030' }}>
                {title}
              </span>
              <span
                style={{
                  background: '#FFD8C8',
                  color: '#A04030',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '999px',
                  flexShrink: 0,
                  marginLeft: '12px',
                }}
              >
                {t('progress.visited', { n: count })}
              </span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
