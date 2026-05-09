import { useEffect, useState, useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import Papa from 'papaparse';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { toast } from '@/store/toastStore';
import { cn } from '@/lib/cn';
import { getUsersCreatedSince, getProgressSince, getAllUsers } from '@/lib/queries/admin';

const CHART_STYLE = { fontSize: 11, fontFamily: 'Inter, sans-serif' };
const TOOLTIP_STYLE = {
  background: '#fff', border: '1px solid #EBE8E2',
  borderRadius: 12, fontSize: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
};

const ANIM_COLORS = {
  chemistry: '#F59E0B', math: '#3B82F6',
  physics: '#8B5CF6', biology: '#10B981', generic: '#64748B',
};

const DATE_RANGES = [
  { label: '7d', days: 7 },
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function subtractDays(d, n) {
  const r = new Date(d);
  r.setDate(r.getDate() - n);
  return r;
}

function buildDayBuckets(items, dateField, days, countField = null) {
  const buckets = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = subtractDays(new Date(), i);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const dayStr = d.toISOString().slice(0, 10);
    const dayItems = (items ?? []).filter((x) => (x[dateField] ?? '').slice(0, 10) === dayStr);
    buckets.push({ date: label, count: dayItems.length });
  }
  return buckets;
}

function buildCompletionBuckets(progressRows, days) {
  const types = Object.keys(ANIM_COLORS);
  const buckets = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = subtractDays(new Date(), i);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const dayStr = d.toISOString().slice(0, 10);
    const dayRows = (progressRows ?? []).filter((x) => (x.completed_at ?? '').slice(0, 10) === dayStr);
    const bucket = { date: label };
    types.forEach((t) => {
      bucket[t] = dayRows.filter((r) => r.topics?.animation_type === t).length;
    });
    buckets.push(bucket);
  }
  return buckets;
}

function buildDAU(progressRows, days) {
  const buckets = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = subtractDays(new Date(), i);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const dayStr = d.toISOString().slice(0, 10);
    const dayRows = (progressRows ?? []).filter((x) => (x.completed_at ?? '').slice(0, 10) === dayStr);
    const unique = new Set(dayRows.map((r) => r.user_id)).size;
    buckets.push({ date: label, users: unique });
  }
  return buckets;
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionCard({ title, children, loading }) {
  return (
    <div className="rounded-2xl border border-border bg-surface shadow-soft overflow-hidden">
      <div className="px-5 py-4 border-b border-border">
        <h2 className="font-display text-sm font-semibold tracking-tight text-ink">{title}</h2>
      </div>
      <div className="p-5">
        {loading ? (
          <div className="flex items-center justify-center h-48"><Spinner size="lg" /></div>
        ) : children}
      </div>
    </div>
  );
}

function FunnelBar({ label, value, max, color }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-ink-muted w-40 shrink-0">{label}</span>
      <div className="flex-1 h-6 bg-ink/5 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="text-sm font-semibold text-ink w-20 text-right">
        {value.toLocaleString()} <span className="text-xs font-normal text-ink-muted">({pct}%)</span>
      </span>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function AnalyticsPanel() {
  const [range, setRange] = useState(30);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [progress, setProgress] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);

  async function load(days) {
    setLoading(true);
    const since = subtractDays(new Date(), days);
    const [uRes, pRes, allRes] = await Promise.all([
      getUsersCreatedSince(since),
      getProgressSince(since),
      getAllUsers(),
    ]);
    if (uRes.error) toast.error(uRes.error.message);
    else setUsers(uRes.data ?? []);
    if (pRes.error) toast.error(pRes.error.message);
    else setProgress(pRes.data ?? []);
    if (allRes.error) toast.error(allRes.error.message);
    else setTotalUsers(allRes.data?.length ?? 0);
    setLoading(false);
  }

  useEffect(() => { load(range); }, [range]);

  const growthData = useMemo(() => buildDayBuckets(users, 'created_at', range), [users, range]);
  const dauData = useMemo(() => buildDAU(progress, range), [progress, range]);
  const completionsData = useMemo(() => buildCompletionBuckets(progress, range), [progress, range]);

  const allUsers = totalUsers;
  const premiumUsers = Math.max(0, allUsers - users.length); // approx from full allRes not great; see below
  const completedUsers = new Set(progress.map((p) => p.user_id)).size;
  const funnelMax = allUsers;

  function exportCSV() {
    const rows = growthData.map((d, i) => ({
      date: d.date,
      new_signups: d.count,
      active_users: dauData[i]?.users ?? 0,
      completions: progress.filter((p) => (p.completed_at ?? '').slice(0, 7) === new Date().toISOString().slice(0, 7)).length,
    }));
    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${range}d-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('CSV exported');
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Analytics</h1>
          <p className="mt-0.5 text-sm text-ink-muted">Platform engagement overview</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-1">
            {DATE_RANGES.map(({ label, days }) => (
              <button
                key={label}
                type="button"
                onClick={() => setRange(days)}
                className={cn('px-3 py-1.5 rounded-full text-xs font-medium transition-colors', range === days ? 'bg-accent text-white' : 'bg-ink/5 text-ink-muted hover:text-ink')}
              >
                {label}
              </button>
            ))}
          </div>
          <Button variant="secondary" size="sm" onClick={exportCSV}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* DAU */}
        <SectionCard title={`Daily Active Users — last ${range} days`} loading={loading}>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={dauData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EBE8E2" vertical={false} />
              <XAxis dataKey="date" tick={{ ...CHART_STYLE, fill: '#6B6B72' }} axisLine={false} tickLine={false} interval={Math.floor(range / 7)} />
              <YAxis tick={{ ...CHART_STYLE, fill: '#6B6B72' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Line type="monotone" dataKey="users" name="Active Users" stroke="#3B5BDB" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </SectionCard>

        {/* User growth */}
        <SectionCard title={`New Signups — last ${range} days`} loading={loading}>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={growthData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EBE8E2" vertical={false} />
              <XAxis dataKey="date" tick={{ ...CHART_STYLE, fill: '#6B6B72' }} axisLine={false} tickLine={false} interval={Math.floor(range / 7)} />
              <YAxis tick={{ ...CHART_STYLE, fill: '#6B6B72' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="count" name="Signups" fill="#E8956E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>

        {/* Completions by type */}
        <SectionCard title="Animation Completions by Type" loading={loading}>
          {progress.length === 0 ? (
            <p className="text-sm text-ink-muted text-center py-16">No completion data for this period.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={completionsData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EBE8E2" vertical={false} />
                <XAxis dataKey="date" tick={{ ...CHART_STYLE, fill: '#6B6B72' }} axisLine={false} tickLine={false} interval={Math.floor(range / 7)} />
                <YAxis tick={{ ...CHART_STYLE, fill: '#6B6B72' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ ...CHART_STYLE, paddingTop: 8 }} />
                {Object.entries(ANIM_COLORS).map(([type, color]) => (
                  <Bar key={type} dataKey={type} stackId="a" fill={color} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          )}
        </SectionCard>

        {/* Conversion funnel */}
        <SectionCard title="Engagement Funnel" loading={loading}>
          <div className="space-y-3">
            <FunnelBar label="Total Registered Users" value={allUsers} max={allUsers} color="#3B5BDB" />
            <FunnelBar label="Active Learners (this period)" value={completedUsers} max={allUsers} color="#10B981" />
            <FunnelBar label="Completed ≥1 Topic" value={completedUsers} max={allUsers} color="#8B5CF6" />
            <FunnelBar label="New Signups (this period)" value={users.length} max={allUsers} color="#E8956E" />
          </div>
          <p className="mt-4 text-[11px] text-ink-muted">
            Active = at least one topic watched in the selected date range.
          </p>
        </SectionCard>
      </div>
    </div>
  );
}
