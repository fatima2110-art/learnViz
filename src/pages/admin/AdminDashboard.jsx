import { useEffect, useMemo, useState } from 'react';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  Users,
  Crown,
  Play,
  Banknote,
  X,
  BookOpen,
  Clock,
  Flame,
  BarChart3,
  BadgePlus,
} from 'lucide-react';
import { Spinner } from '@/components/ui/Spinner';
import { toast } from '@/store/toastStore';
import { useLanguage } from '@/i18n/LanguageProvider';
import {
  getAdminStats,
  getRecentSignups,
  getUsersCreatedSince,
  getProgressSince,
  getStudentsWithProgress,
  getTotalTopicCount,
} from '@/lib/queries/admin';

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildDayBuckets(items, dateField, days = 30) {
  const buckets = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const dayStr = d.toISOString().slice(0, 10);
    const count = (items ?? []).filter(
      (x) => (x[dateField] ?? '').slice(0, 10) === dayStr,
    ).length;
    buckets.push({ date: label, count });
  }
  return buckets;
}

function buildTopTopics(progressRows) {
  const map = {};
  (progressRows ?? []).forEach((p) => {
    const title = (p.topics?.title ?? 'Unknown').slice(0, 28);
    map[title] = (map[title] ?? 0) + 1;
  });
  return Object.entries(map)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([title, watches]) => ({ title, watches }));
}

function fmtDatePK(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-PK', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

function fmtShortDatePK(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' });
}

// ── Theme tokens ──────────────────────────────────────────────────────────────

const KPI_CARDS = [
  { key: 'totalUsers',    titleKey: 'admin.totalUsers',          icon: Users,   color: '#7B5EA7', bg: '#F0EDFF', border: '#DDD0FF' },
  { key: 'premiumUsers',  titleKey: 'admin.premiumUsers',        icon: Crown,   color: '#C06080', bg: '#FFF5F0', border: '#FFD8C8' },
  { key: 'watchedToday',  titleKey: 'admin.topicsWatchedToday',  icon: Play,    color: '#3A9E6E', bg: '#E8F8F0', border: '#B8EDCF' },
  { key: 'revenueMonth',  titleKey: 'admin.revenueThisMonth',    icon: Banknote, color: '#4A90C4', bg: '#F0F8FF', border: '#C0DCFF' },
];

const SUBJECT_BAR_COLORS = {
  Chemistry: '#A78BFA',
  Physics: '#FCA5A5',
  Biology: '#6EE7B7',
  Mathematics: '#93C5FD',
};

const CHART_TICK = { fontSize: 11, fontFamily: 'Inter, sans-serif', fill: '#9CA3AF' };
const CHART_TOOLTIP = {
  background: '#fff',
  border: '1.5px solid #EDEDF5',
  borderRadius: 12,
  fontSize: 12,
  boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
};

// ── Sub-components ────────────────────────────────────────────────────────────

function KpiCard({ card, value, loading }) {
  const { t } = useLanguage();
  const Icon = card.icon;
  return (
    <div
      style={{
        background: card.bg,
        border: `1.5px solid ${card.border}`,
        borderRadius: '16px',
        padding: '18px 20px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '14px',
      }}
    >
      <div
        style={{
          width: '42px',
          height: '42px',
          borderRadius: '12px',
          background: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        }}
      >
        <Icon size={20} color={card.color} />
      </div>
      <div style={{ minWidth: 0 }}>
        {loading ? (
          <div style={{ height: '28px', width: '70px', background: 'rgba(0,0,0,0.06)', borderRadius: '8px' }} />
        ) : (
          <div style={{ fontSize: '26px', fontWeight: 800, color: card.color, lineHeight: 1 }}>
            {value}
          </div>
        )}
        <div style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '6px', fontWeight: 500 }}>
          {t(card.titleKey)}
        </div>
      </div>
    </div>
  );
}

function PanelCard({ title, right, children, padded = true }) {
  return (
    <div
      style={{
        background: 'white',
        border: '1.5px solid #EDEDF5',
        borderRadius: '16px',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '14px 20px',
          borderBottom: '1.5px solid #EDEDF5',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <h2 style={{ fontWeight: 700, fontSize: '15px', color: '#2D2B55', letterSpacing: '-0.01em' }}>
          {title}
        </h2>
        {right ?? null}
      </div>
      <div style={{ padding: padded ? '20px' : 0 }}>{children}</div>
    </div>
  );
}

function LoadingBlock({ height = 200 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height }}>
      <Spinner size="lg" />
    </div>
  );
}

// ── Student card grid ────────────────────────────────────────────────────────

function computeStudentSummary(student, totalTopics) {
  const rows = student.user_progress ?? [];
  const watched = rows.filter((p) => p.watched);
  const completed = watched.length;
  const denom = totalTopics > 0 ? totalTopics : 150;
  const pct = Math.min(100, Math.round((completed / denom) * 100));

  const lastActive = rows
    .map((p) => p.completed_at ?? p.created_at)
    .filter(Boolean)
    .sort((a, b) => new Date(b) - new Date(a))[0] ?? null;

  const subjectCount = {};
  watched.forEach((p) => {
    const sub = p.topics?.chapters?.subjects?.name ?? 'Unknown';
    subjectCount[sub] = (subjectCount[sub] ?? 0) + 1;
  });
  const topSubject = Object.entries(subjectCount).sort(([, a], [, b]) => b - a)[0]?.[0] ?? 'None';

  return { completed, pct, lastActive, topSubject };
}

function StudentCard({ student, totalTopics, onClick }) {
  const { t } = useLanguage();
  const { completed, pct, lastActive, topSubject } = computeStudentSummary(student, totalTopics);
  return (
    <div
      onClick={onClick}
      style={{
        background: '#FAFAFA',
        border: '1.5px solid #EDEDF5',
        borderRadius: '14px',
        padding: '14px 16px',
        cursor: 'pointer',
        transition: 'all 0.15s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = '#F5F0FF';
        e.currentTarget.style.borderColor = '#DDD0FF';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = '#FAFAFA';
        e.currentTarget.style.borderColor = '#EDEDF5';
        e.currentTarget.style.transform = 'none';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #A78BFA, #C4B5FD)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 700,
            fontSize: '14px',
            flexShrink: 0,
          }}
        >
          {student.full_name?.charAt(0)?.toUpperCase() ?? '?'}
        </div>
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontWeight: 700,
              color: '#1A1A2E',
              fontSize: '13px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {student.full_name ?? 'Unknown'}
          </div>
          <div
            style={{
              fontSize: '11px',
              color: '#9CA3AF',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {student.email}
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
          <span style={{ fontSize: '11px', color: '#9CA3AF' }}>{t('admin.topicsCompleted', { n: completed })}</span>
          <span style={{ fontSize: '11px', fontWeight: 700, color: '#7B5EA7' }}>{pct}%</span>
        </div>
        <div style={{ height: '5px', background: '#F3F4F6', borderRadius: '999px', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              borderRadius: '999px',
              background: 'linear-gradient(90deg, #A78BFA, #C4B5FD)',
              width: `${pct}%`,
              transition: 'width 0.4s ease',
            }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        <span
          style={{
            background: '#EDFFF5',
            color: '#276649',
            fontSize: '10px',
            fontWeight: 600,
            padding: '2px 8px',
            borderRadius: '999px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <BookOpen size={11} /> {topSubject}
        </span>
        <span
          style={{
            background: '#F0F8FF',
            color: '#2A5A8A',
            fontSize: '10px',
            fontWeight: 600,
            padding: '2px 8px',
            borderRadius: '999px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <Clock size={11} /> {lastActive ? fmtShortDatePK(lastActive) : t('admin.noActivity')}
        </span>
      </div>
    </div>
  );
}

// ── Student detail modal ──────────────────────────────────────────────────────

function StudentDetailModal({ student, totalTopics, onClose }) {
  const { t } = useLanguage();
  const denom = totalTopics > 0 ? totalTopics : 150;
  const rows = student.user_progress ?? [];
  const watched = rows.filter((p) => p.watched);
  const comp = watched.length;
  const pct = Math.min(100, Math.round((comp / denom) * 100));
  const lastActive = rows
    .map((p) => p.completed_at ?? p.created_at)
    .filter(Boolean)
    .sort((a, b) => new Date(b) - new Date(a))[0] ?? null;

  const topicCounts = useMemo(() => {
    const m = {};
    rows.forEach((p) => {
      const title = p.topics?.title;
      if (title) m[title] = (m[title] ?? 0) + 1;
    });
    return Object.entries(m).sort(([, a], [, b]) => b - a).slice(0, 5);
  }, [rows]);

  const subjectBreakdown = useMemo(() => {
    const subMap = {};
    watched.forEach((p) => {
      const sub = p.topics?.chapters?.subjects?.name ?? 'Unknown';
      subMap[sub] = (subMap[sub] ?? 0) + 1;
    });
    const total = Object.values(subMap).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(subMap)
      .sort(([, a], [, b]) => b - a)
      .map(([name, count]) => ({ name, count, pct: Math.round((count / total) * 100) }));
  }, [watched]);

  const statCards = [
    { label: t('admin.completed'),  value: comp, bg: '#F0EDFF', color: '#7B5EA7' },
    { label: t('admin.completion'), value: `${pct}%`, bg: '#E8F8F0', color: '#3A9E6E' },
    { label: t('admin.col.class'),  value: t('dashboard.classLevel', { n: student.class_level ?? 9 }), bg: '#FFF5F0', color: '#A04030' },
    { label: t('admin.lastActive'), value: lastActive ? fmtShortDatePK(lastActive) : t('admin.never'), bg: '#F0F8FF', color: '#2A5A8A' },
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.4)',
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'white',
          borderRadius: '20px',
          width: '100%',
          maxWidth: '600px',
          maxHeight: '85vh',
          overflowY: 'auto',
          padding: '24px',
          position: 'relative',
          boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: '#F3F4F6',
            border: 'none',
            borderRadius: '8px',
            width: '32px',
            height: '32px',
            cursor: 'pointer',
            fontSize: '16px',
            color: '#6B7280',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={14} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #A78BFA, #C4B5FD)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 800,
              fontSize: '22px',
              flexShrink: 0,
            }}
          >
            {student.full_name?.charAt(0)?.toUpperCase() ?? '?'}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: '18px', color: '#1A1A2E' }}>
              {student.full_name ?? 'Unknown'}
            </div>
            <div style={{ fontSize: '13px', color: '#9CA3AF' }}>{student.email}</div>
            <div style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '2px' }}>
              {t('admin.joined', { date: fmtDatePK(student.created_at) })}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '20px' }}>
          {statCards.map((s) => (
            <div
              key={s.label}
              style={{
                background: s.bg,
                borderRadius: '12px',
                padding: '12px 10px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '15px', fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '10px', color: '#9CA3AF', marginTop: '3px' }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ marginBottom: '20px' }}>
          <div
            style={{
              fontWeight: 700,
              fontSize: '14px',
              color: '#2D2B55',
              marginBottom: '10px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Flame size={14} color="#F97316" /> {t('admin.mostVisited')}
          </div>
          {topicCounts.length === 0 ? (
            <div
              style={{
                padding: '16px',
                background: '#F9FAFB',
                borderRadius: '12px',
                color: '#9CA3AF',
                fontSize: '13px',
                textAlign: 'center',
              }}
            >
              {t('admin.noTopicsVisited')}
            </div>
          ) : (
            topicCounts.map(([title, count]) => (
              <div
                key={title}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  marginBottom: '6px',
                  background: '#F9FAFB',
                  borderRadius: '10px',
                  border: '1px solid #EDEDF5',
                  gap: '12px',
                }}
              >
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#1A1A2E',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {title}
                </span>
                <span
                  style={{
                    background: '#F0EDFF',
                    color: '#7B5EA7',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '999px',
                    flexShrink: 0,
                  }}
                >
                  {count}x
                </span>
              </div>
            ))
          )}
        </div>

        <div>
          <div
            style={{
              fontWeight: 700,
              fontSize: '14px',
              color: '#2D2B55',
              marginBottom: '10px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <BarChart3 size={14} /> {t('admin.progressBySubject')}
          </div>
          {subjectBreakdown.length === 0 ? (
            <div
              style={{
                padding: '16px',
                background: '#F9FAFB',
                borderRadius: '12px',
                color: '#9CA3AF',
                fontSize: '13px',
                textAlign: 'center',
              }}
            >
              {t('admin.noSubjectData')}
            </div>
          ) : (
            subjectBreakdown.map(({ name, count, pct: subPct }) => (
              <div key={name} style={{ marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#374151' }}>{name}</span>
                  <span style={{ fontSize: '12px', color: '#9CA3AF' }}>{count} topics</span>
                </div>
                <div style={{ height: '6px', background: '#F3F4F6', borderRadius: '999px', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      borderRadius: '999px',
                      background: SUBJECT_BAR_COLORS[name] ?? '#A78BFA',
                      width: `${subPct}%`,
                      transition: 'width 0.5s ease',
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [growthData, setGrowthData] = useState([]);
  const [topicsData, setTopicsData] = useState([]);
  const [recentSignups, setRecentSignups] = useState([]);
  const [students, setStudents] = useState([]);
  const [totalTopics, setTotalTopics] = useState(0);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const since30 = new Date();
      since30.setDate(since30.getDate() - 30);
      const since7 = new Date();
      since7.setDate(since7.getDate() - 7);

      const [s, usersRes, progressRes, signupsRes, studentsRes, topicsCountRes] = await Promise.all([
        getAdminStats(),
        getUsersCreatedSince(since30),
        getProgressSince(since7),
        getRecentSignups(10),
        getStudentsWithProgress(),
        getTotalTopicCount(),
      ]);

      setStats(s);
      setGrowthData(buildDayBuckets(usersRes.data, 'created_at', 30));
      setTopicsData(buildTopTopics(progressRes.data));
      setRecentSignups(signupsRes.data ?? []);

      if (studentsRes.error) toast.error(studentsRes.error.message);
      else setStudents(studentsRes.data ?? []);
      if (topicsCountRes.error) toast.error(topicsCountRes.error.message);
      else setTotalTopics(topicsCountRes.count ?? 0);

      setLoading(false);
    }
    load();
  }, []);

  const kpiValues = {
    totalUsers: stats?.totalUsers?.toLocaleString() ?? '—',
    premiumUsers: stats?.premiumUsers?.toLocaleString() ?? '—',
    watchedToday: stats?.watchedToday?.toLocaleString() ?? '—',
    revenueMonth: stats ? `PKR ${stats.revenueMonth.toLocaleString()}` : '—',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <div>
          <h1
            style={{
              fontFamily: 'Space Grotesk, sans-serif',
              fontSize: '26px',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: '#1A1A2E',
            }}
          >
            {t('admin.dashboard')}
          </h1>
          <p style={{ marginTop: '4px', fontSize: '13px', color: '#8B89A8' }}>
            {t('admin.platformOverview')}
          </p>
        </div>
        <span
          style={{
            background: '#FFFFFF',
            border: '1.5px solid #EDEDF5',
            color: '#6B7280',
            fontSize: '12px',
            fontWeight: 600,
            padding: '6px 14px',
            borderRadius: '999px',
          }}
        >
          {new Date().toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })}
        </span>
      </div>

      {/* KPI cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '14px',
        }}
      >
        {KPI_CARDS.map((card) => (
          <KpiCard key={card.key} card={card} value={kpiValues[card.key]} loading={loading} />
        ))}
      </div>

      {/* Charts row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '16px',
        }}
      >
        <PanelCard title={t('admin.userGrowth')}>
          {loading ? (
            <LoadingBlock />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={growthData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                <XAxis dataKey="date" tick={CHART_TICK} axisLine={false} tickLine={false} interval={6} />
                <YAxis tick={CHART_TICK} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={CHART_TOOLTIP} />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Signups"
                  stroke="#A78BFA"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5, fill: '#A78BFA' }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </PanelCard>

        <PanelCard title={t('admin.topTopics')}>
          {loading ? (
            <LoadingBlock />
          ) : topicsData.length === 0 ? (
            <p style={{ color: '#9CA3AF', fontSize: '13px', textAlign: 'center', padding: '48px 0' }}>
              {t('admin.noWatchData')}
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                layout="vertical"
                data={topicsData}
                margin={{ top: 4, right: 16, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" horizontal={false} />
                <XAxis type="number" tick={CHART_TICK} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="title"
                  width={150}
                  tick={CHART_TICK}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={CHART_TOOLTIP} />
                <Bar dataKey="watches" fill="#A78BFA" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </PanelCard>
      </div>

      {/* Student analytics */}
      <div
        style={{
          background: 'white',
          border: '1.5px solid #EDEDF5',
          borderRadius: '16px',
          padding: '20px 24px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <h2
            style={{
              fontWeight: 700,
              fontSize: '16px',
              color: '#2D2B55',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <Users size={16} /> {t('admin.studentAnalytics')}
          </h2>
          <span
            style={{
              background: '#F0EDFF',
              color: '#7B5EA7',
              fontSize: '12px',
              fontWeight: 700,
              padding: '4px 12px',
              borderRadius: '999px',
            }}
          >
            {loading ? '…' : t('admin.studentsCount', { n: students.length })}
          </span>
        </div>

        {loading ? (
          <LoadingBlock height={160} />
        ) : students.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#9CA3AF', fontSize: '14px' }}>
            {t('admin.noStudents')}
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '12px',
            }}
          >
            {students.map((student) => (
              <StudentCard
                key={student.id}
                student={student}
                totalTopics={totalTopics}
                onClick={() => setSelectedStudent(student)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Recent signups */}
      <div
        style={{
          background: 'white',
          border: '1.5px solid #EDEDF5',
          borderRadius: '16px',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '16px 20px', borderBottom: '1.5px solid #EDEDF5' }}>
          <h2
            style={{
              fontWeight: 700,
              fontSize: '15px',
              color: '#2D2B55',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <BadgePlus size={16} /> {t('admin.recentSignups')}
          </h2>
        </div>

        {loading ? (
          <LoadingBlock />
        ) : recentSignups.length === 0 ? (
          <div style={{ padding: '32px', color: '#9CA3AF', fontSize: '13px', textAlign: 'center' }}>
            {t('admin.noSignups')}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#F9FAFB' }}>
                  {[t('admin.col.name'), t('admin.col.email'), t('admin.col.class'), t('admin.col.role'), t('admin.col.joined')].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: '10px 16px',
                        textAlign: 'left',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#6B7280',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentSignups.map((u, i) => (
                  <tr
                    key={u.id}
                    style={{
                      borderTop: '1px solid #F3F4F6',
                      background: i % 2 === 0 ? 'white' : '#FAFAFA',
                    }}
                  >
                    <td style={{ padding: '10px 16px', fontSize: '13px', fontWeight: 600, color: '#1A1A2E' }}>
                      {u.full_name ?? '—'}
                    </td>
                    <td style={{ padding: '10px 16px', fontSize: '12px', color: '#6B7280' }}>
                      {u.email}
                    </td>
                    <td style={{ padding: '10px 16px', fontSize: '12px', color: '#6B7280' }}>
                      {u.class_level ? t('dashboard.classLevel', { n: u.class_level }) : '—'}
                    </td>
                    <td style={{ padding: '10px 16px' }}>
                      <span
                        style={{
                          background: u.role === 'admin' ? '#FFF0C8' : '#F0EDFF',
                          color: u.role === 'admin' ? '#92400E' : '#7B5EA7',
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 10px',
                          borderRadius: '999px',
                        }}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '10px 16px', fontSize: '12px', color: '#9CA3AF' }}>
                      {fmtDatePK(u.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedStudent && (
        <StudentDetailModal
          student={selectedStudent}
          totalTopics={totalTopics}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  );
}
