import { useEffect, useState } from 'react';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { Users, Crown, Play, Banknote } from 'lucide-react';
import { Spinner } from '@/components/ui/Spinner';
import {
  getAdminStats, getRecentSignups,
  getUsersCreatedSince, getProgressSince,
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
      (x) => (x[dateField] ?? '').slice(0, 10) === dayStr
    ).length;
    buckets.push({ date: label, count });
  }
  return buckets;
}

function buildTopTopics(progressRows) {
  const map = {};
  (progressRows ?? []).forEach((p) => {
    const title = (p.topics?.title ?? 'Unknown').slice(0, 22);
    map[title] = (map[title] ?? 0) + 1;
  });
  return Object.entries(map)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([title, watches]) => ({ title, watches }));
}

const CHART_STYLE = {
  fontSize: 11,
  fontFamily: 'Inter, sans-serif',
};
const TOOLTIP_STYLE = {
  background: '#fff',
  border: '1px solid #EBE8E2',
  borderRadius: 12,
  fontSize: 12,
  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
};

// ── Sub-components ────────────────────────────────────────────────────────────

const KPI_PALETTE = [
  { bg: '#F0EDFF', iconBg: '#DDD0FF', iconColor: '#7B5EA7', valueColor: '#5B3FA0' },
  { bg: '#FFF5F0', iconBg: '#FFD8C8', iconColor: '#A04030', valueColor: '#A04030' },
  { bg: '#E8F8F0', iconBg: '#B8EDCF', iconColor: '#276649', valueColor: '#276649' },
  { bg: '#F0F8FF', iconBg: '#C0DCFF', iconColor: '#2A5A8A', valueColor: '#2A5A8A' },
];

function KpiCard({ title, value, icon: Icon, loading, paletteIndex = 0 }) {
  const p = KPI_PALETTE[paletteIndex % KPI_PALETTE.length];
  return (
    <div
      style={{
        background: p.bg,
        border: '1.5px solid #EDEDF5',
        borderRadius: '16px',
        padding: '18px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '14px',
      }}
    >
      <span
        style={{
          display: 'inline-flex',
          height: '40px',
          width: '40px',
          flexShrink: 0,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '12px',
          background: p.iconBg,
          color: p.iconColor,
        }}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p style={{ fontSize: '11px', fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {title}
        </p>
        {loading ? (
          <div className="mt-1 h-7 w-20 animate-pulse rounded bg-ink/5" />
        ) : (
          <p
            style={{
              marginTop: '4px',
              fontFamily: 'Space Grotesk, sans-serif',
              fontSize: '22px',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: p.valueColor,
            }}
          >
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

function SectionCard({ title, children, loading }) {
  return (
    <div
      style={{
        background: '#FFFFFF',
        border: '1.5px solid #EDEDF5',
        borderRadius: '16px',
        overflow: 'hidden',
      }}
    >
      <div style={{ padding: '14px 20px', borderBottom: '1px solid #EDEDF5' }}>
        <h2 style={{ fontFamily: 'Space Grotesk, sans-serif', fontSize: '14px', fontWeight: 600, color: '#2D2B55', letterSpacing: '-0.01em' }}>
          {title}
        </h2>
      </div>
      <div style={{ padding: '20px' }}>
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <Spinner size="lg" />
          </div>
        ) : children}
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [growthData, setGrowthData] = useState([]);
  const [topicsData, setTopicsData] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const since30 = new Date();
      since30.setDate(since30.getDate() - 30);
      const since7 = new Date();
      since7.setDate(since7.getDate() - 7);

      const [s, usersRes, progressRes, signupsRes] = await Promise.all([
        getAdminStats(),
        getUsersCreatedSince(since30),
        getProgressSince(since7),
        getRecentSignups(10),
      ]);

      setStats(s);
      setGrowthData(buildDayBuckets(usersRes.data, 'created_at', 30));
      setTopicsData(buildTopTopics(progressRes.data));
      setRecentUsers(signupsRes.data ?? []);
      setLoading(false);
    }
    load();
  }, []);

  const kpis = [
    { title: 'Total Users', value: stats?.totalUsers?.toLocaleString() ?? '—', icon: Users },
    { title: 'Premium Users', value: stats?.premiumUsers?.toLocaleString() ?? '—', icon: Crown },
    { title: 'Topics Watched Today', value: stats?.watchedToday?.toLocaleString() ?? '—', icon: Play },
    {
      title: 'Revenue This Month',
      value: stats ? `PKR ${stats.revenueMonth.toLocaleString()}` : '—',
      icon: Banknote,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Dashboard</h1>
        <p className="mt-1 text-sm text-ink-muted">Platform overview</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => (
          <KpiCard key={k.title} {...k} loading={loading} paletteIndex={i} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="User Growth — last 30 days" loading={loading}>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={growthData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EBE8E2" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ ...CHART_STYLE, fill: '#6B6B72' }}
                axisLine={false}
                tickLine={false}
                interval={6}
              />
              <YAxis
                tick={{ ...CHART_STYLE, fill: '#6B6B72' }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Line
                type="monotone"
                dataKey="count"
                name="Signups"
                stroke="#A78BFA"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#A78BFA' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Top 5 Topics — this week" loading={loading}>
          {topicsData.length === 0 ? (
            <p className="text-sm text-ink-muted text-center py-16">No watch data this week.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={topicsData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EBE8E2" vertical={false} />
                <XAxis
                  dataKey="title"
                  tick={{ ...CHART_STYLE, fill: '#6B6B72' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ ...CHART_STYLE, fill: '#6B6B72' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="watches" name="Watches" fill="#A78BFA" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </SectionCard>
      </div>

      {/* Recent Signups */}
      <SectionCard title="Recent Signups" loading={loading}>
        {recentUsers.length === 0 ? (
          <p className="text-sm text-ink-muted text-center py-8">No signups yet.</p>
        ) : (
          <div className="overflow-x-auto -mx-5">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="py-2 px-5 font-medium text-ink-muted text-xs uppercase tracking-wide">Name</th>
                  <th className="py-2 px-5 font-medium text-ink-muted text-xs uppercase tracking-wide">Email</th>
                  <th className="py-2 px-5 font-medium text-ink-muted text-xs uppercase tracking-wide">Class</th>
                  <th className="py-2 px-5 font-medium text-ink-muted text-xs uppercase tracking-wide">Role</th>
                  <th className="py-2 px-5 font-medium text-ink-muted text-xs uppercase tracking-wide">Joined</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.map((u, i) => (
                  <tr
                    key={u.id}
                    className={`border-b border-border/40 hover:bg-canvas/60 transition-colors ${
                      i % 2 === 1 ? 'bg-[#FBFAF7]' : ''
                    }`}
                  >
                    <td className="py-2.5 px-5 font-medium text-ink">{u.full_name ?? '—'}</td>
                    <td className="py-2.5 px-5 text-ink-muted">{u.email}</td>
                    <td className="py-2.5 px-5 text-ink-muted">
                      {u.class_level ? `Class ${u.class_level}` : '—'}
                    </td>
                    <td className="py-2.5 px-5">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          u.role === 'admin'
                            ? 'bg-accent-warm/10 text-accent-warm'
                            : 'bg-ink/5 text-ink-muted'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-2.5 px-5 text-ink-muted text-xs">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
