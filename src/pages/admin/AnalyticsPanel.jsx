import { useEffect, useState, useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import Papa from 'papaparse';
import { Download, CheckCircle2, Calendar, BarChart3, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { toast } from '@/store/toastStore';
import { cn } from '@/lib/cn';
import {
  getUsersCreatedSince, getProgressSince, getAllUsers,
  getStudentsWithProgress, getTotalTopicCount,
} from '@/lib/queries/admin';
import { useLanguage } from '@/i18n/LanguageProvider';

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
  const { t } = useLanguage();
  const [range, setRange] = useState(30);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [progress, setProgress] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [students, setStudents] = useState([]);
  const [totalTopics, setTotalTopics] = useState(0);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);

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

  async function loadStudents() {
    setStudentsLoading(true);
    const [sRes, tRes] = await Promise.all([
      getStudentsWithProgress(),
      getTotalTopicCount(),
    ]);
    if (sRes.error) toast.error(sRes.error.message);
    else setStudents(sRes.data ?? []);
    if (tRes.error) toast.error(tRes.error.message);
    else setTotalTopics(tRes.count ?? 0);
    setStudentsLoading(false);
  }

  useEffect(() => { load(range); }, [range]);
  useEffect(() => { loadStudents(); }, []);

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
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">{t('admin.analytics')}</h1>
          <p className="mt-0.5 text-sm text-ink-muted">{t('admin.engagement')}</p>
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
            <Download className="h-4 w-4" /> {t('admin.exportCSV')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* DAU */}
        <SectionCard title={t('admin.dau', { n: range })} loading={loading}>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={dauData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EBE8E2" vertical={false} />
              <XAxis dataKey="date" tick={{ ...CHART_STYLE, fill: '#6B6B72' }} axisLine={false} tickLine={false} interval={Math.floor(range / 7)} />
              <YAxis tick={{ ...CHART_STYLE, fill: '#6B6B72' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Line type="monotone" dataKey="users" name="Active Users" stroke="#A78BFA" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </SectionCard>

        {/* User growth */}
        <SectionCard title={t('admin.newSignups', { n: range })} loading={loading}>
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
        <SectionCard title={t('admin.completionsByType')} loading={loading}>
          {progress.length === 0 ? (
            <p className="text-sm text-ink-muted text-center py-16">{t('admin.noCompletionData')}</p>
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
        <SectionCard title={t('admin.engagementFunnel')} loading={loading}>
          <div className="space-y-3">
            <FunnelBar label={t('admin.funnel.totalReg')} value={allUsers} max={allUsers} color="#A78BFA" />
            <FunnelBar label={t('admin.funnel.active')} value={completedUsers} max={allUsers} color="#10B981" />
            <FunnelBar label={t('admin.funnel.completed')} value={completedUsers} max={allUsers} color="#8B5CF6" />
            <FunnelBar label={t('admin.funnel.newSignups')} value={users.length} max={allUsers} color="#E8956E" />
          </div>
          <p className="mt-4 text-[11px] text-ink-muted">
            {t('admin.funnelFootnote')}
          </p>
        </SectionCard>
      </div>

      {/* ── Per-student analytics ─────────────────────────────────────── */}
      <StudentAnalyticsSection
        students={students}
        totalTopics={totalTopics}
        loading={studentsLoading}
        onSelect={setSelectedStudent}
      />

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

// ── Per-student analytics ─────────────────────────────────────────────────────

function computeStudentStats(student, totalTopics) {
  const progressRows = student.user_progress ?? [];
  const watched = progressRows.filter((p) => p.watched);
  const completed = watched.length;
  const completionPct = totalTopics > 0 ? Math.min(100, Math.round((completed / totalTopics) * 100)) : 0;
  const lastActive = watched
    .map((p) => p.completed_at ?? p.created_at)
    .filter(Boolean)
    .sort((a, b) => new Date(b) - new Date(a))[0] ?? null;
  return { completed, completionPct, lastActive, watched };
}

function StudentAnalyticsSection({ students, totalTopics, loading, onSelect }) {
  const { t } = useLanguage();
  return (
    <div
      style={{
        background: '#FFFFFF',
        border: '1.5px solid #EDEDF5',
        borderRadius: '20px',
        padding: '20px',
        marginTop: '20px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#2D2B55', letterSpacing: '-0.01em' }}>
          {t('admin.studentAnalytics')}
        </h2>
        <span style={{ fontSize: '12px', color: '#8B89A8' }}>
          {loading
            ? t('common.loading')
            : `${t('admin.studentsCount', { n: students.length })} · ${totalTopics} ${t('admin.totalTopics')}`}
        </span>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
          <Spinner size="lg" />
        </div>
      ) : students.length === 0 ? (
        <p style={{ color: '#9CA3AF', fontSize: '13px', textAlign: 'center', padding: '24px 0' }}>
          {t('admin.noStudents')}
        </p>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '14px',
          }}
        >
          {students.map((student) => {
            const { completed, completionPct, lastActive } = computeStudentStats(student, totalTopics);
            return (
              <div
                key={student.id}
                onClick={() => onSelect(student)}
                style={{
                  background: 'white',
                  border: '1.5px solid #EDEDF5',
                  borderRadius: '16px',
                  padding: '16px',
                  cursor: 'pointer',
                  transition: 'transform 0.15s, box-shadow 0.15s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #A78BFA, #C4B5FD)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontWeight: 700,
                      fontSize: '16px',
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
                        fontSize: '14px',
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

                <div style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', color: '#6B7280', fontWeight: 600 }}>Progress</span>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#7B5EA7' }}>{completionPct}%</span>
                  </div>
                  <div style={{ height: '6px', background: '#F3F4F6', borderRadius: '999px', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        borderRadius: '999px',
                        background: 'linear-gradient(90deg, #A78BFA, #C4B5FD)',
                        width: `${completionPct}%`,
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      background: '#F0EDFF',
                      color: '#7B5EA7',
                      fontSize: '10px',
                      fontWeight: 600,
                      padding: '3px 8px',
                      borderRadius: '999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <CheckCircle2 size={11} /> {completed} {t('progress.topicsCompleted').toLowerCase()}
                  </span>
                  <span
                    style={{
                      background: '#E8F8F0',
                      color: '#276649',
                      fontSize: '10px',
                      fontWeight: 600,
                      padding: '3px 8px',
                      borderRadius: '999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <Calendar size={11} /> {lastActive ? new Date(lastActive).toLocaleDateString() : t('admin.never')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StudentDetailModal({ student, totalTopics, onClose }) {
  const { t } = useLanguage();
  const { completed, completionPct, watched } = computeStudentStats(student, totalTopics);

  const subjectBreakdown = useMemo(() => {
    const subjectMap = {};
    watched.forEach((p) => {
      const sub = p.topics?.chapters?.subjects?.name ?? 'Unknown';
      subjectMap[sub] = (subjectMap[sub] ?? 0) + 1;
    });
    const total = Object.values(subjectMap).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(subjectMap)
      .sort(([, a], [, b]) => b - a)
      .map(([name, count]) => ({ name, count, pct: Math.round((count / total) * 100) }));
  }, [watched]);

  const summaryCards = [
    { label: t('admin.completed'),    value: completed, bg: '#F0EDFF', color: '#7B5EA7' },
    { label: t('admin.totalTopics'),  value: totalTopics, bg: '#E8F8F0', color: '#276649' },
    { label: t('admin.completion'),   value: `${completionPct}%`, bg: '#FFF5F0', color: '#A04030' },
    { label: t('admin.col.joined'),   value: new Date(student.created_at).toLocaleDateString(), bg: '#F0F8FF', color: '#2A5A8A' },
  ];

  const sortedWatched = [...watched].sort(
    (a, b) => new Date(b.completed_at ?? b.created_at) - new Date(a.completed_at ?? a.created_at),
  );

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: 100,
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
          maxWidth: '640px',
          maxHeight: '85vh',
          overflowY: 'auto',
          padding: '24px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #A78BFA, #C4B5FD)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 700,
                fontSize: '20px',
                flexShrink: 0,
              }}
            >
              {student.full_name?.charAt(0)?.toUpperCase() ?? '?'}
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: '18px',
                  color: '#1A1A2E',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {student.full_name ?? 'Unknown'}
              </div>
              <div
                style={{
                  fontSize: '13px',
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
          <button
            type="button"
            onClick={onClose}
            style={{
              background: '#F3F4F6',
              border: 'none',
              borderRadius: '8px',
              width: '32px',
              height: '32px',
              cursor: 'pointer',
              fontSize: '16px',
              color: '#6B7280',
              flexShrink: 0,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={14} />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '8px',
            marginBottom: '20px',
          }}
        >
          {summaryCards.map((s) => (
            <div
              key={s.label}
              style={{
                background: s.bg,
                borderRadius: '12px',
                padding: '10px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '16px', fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '10px', color: '#9CA3AF', marginTop: '2px' }}>{s.label}</div>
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
            <CheckCircle2 size={14} color="#16A34A" /> {t('admin.completedTopics')} ({completed})
          </div>
          {sortedWatched.length === 0 ? (
            <p style={{ color: '#9CA3AF', fontSize: '12px', padding: '12px 0' }}>
              {t('admin.noTopicsCompleted')}
            </p>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                maxHeight: '220px',
                overflowY: 'auto',
              }}
            >
              {sortedWatched.map((p) => {
                const animType = p.topics?.animation_type ?? 'general';
                const isChem = animType === 'chemistry';
                return (
                  <div
                    key={p.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      background: '#F9FAFB',
                      borderRadius: '10px',
                      border: '1px solid #EDEDF5',
                      gap: '12px',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: 600,
                          color: '#1A1A2E',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {p.topics?.title ?? 'Unknown'}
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
                        {p.topics?.chapters?.subjects?.name ?? '—'} → {p.topics?.chapters?.title ?? '—'}
                      </div>
                    </div>
                    <span
                      style={{
                        background: isChem ? '#F0EDFF' : '#E8F8F0',
                        color: isChem ? '#7B5EA7' : '#276649',
                        fontSize: '10px',
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: '999px',
                        flexShrink: 0,
                      }}
                    >
                      {animType}
                    </span>
                  </div>
                );
              })}
            </div>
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
            <BarChart3 size={14} /> {t('admin.activityBySubject')}
          </div>
          {subjectBreakdown.length === 0 ? (
            <p style={{ color: '#9CA3AF', fontSize: '12px', padding: '4px 0' }}>
              {t('admin.noActivityYet')}
            </p>
          ) : (
            subjectBreakdown.map(({ name, count, pct }) => (
              <div key={name} style={{ marginBottom: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#374151' }}>{name}</span>
                  <span style={{ fontSize: '12px', color: '#9CA3AF' }}>{count} topics</span>
                </div>
                <div style={{ height: '6px', background: '#F3F4F6', borderRadius: '999px', overflow: 'hidden' }}>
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
            ))
          )}
        </div>
      </div>
    </div>
  );
}
