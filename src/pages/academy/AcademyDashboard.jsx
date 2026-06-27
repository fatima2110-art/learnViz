import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, UserCheck, GraduationCap, Activity, Plus, UserPlus,
  Building2, ArrowRight, KeyRound,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import {
  getActiveStudentCount,
  getPendingStudentCount,
  getClassCount,
  getActiveThisWeekCount,
} from '@/lib/queries/academy';

// ── KPI configuration ───────────────────────────────────────────────────────

const KPI_CARDS = [
  {
    key: 'activeStudents',
    title: 'Total Students',
    icon: Users,
    color: '#0F766E',
    bg: '#E8F8F0',
    border: '#B8EDCF',
  },
  {
    key: 'pendingStudents',
    title: 'Pending Approvals',
    icon: UserCheck,
    color: '#E8956E',
    bg: '#FFF5F0',
    border: '#FFD8C8',
  },
  {
    key: 'classes',
    title: 'Total Classes',
    icon: GraduationCap,
    color: '#059669',
    bg: '#E6F4EA',
    border: '#A7F3D0',
  },
  {
    key: 'activeThisWeek',
    title: 'Active This Week',
    icon: Activity,
    color: '#4A90C4',
    bg: '#F0F8FF',
    border: '#C0DCFF',
  },
];

// ── KPI card ────────────────────────────────────────────────────────────────

function KpiCard({ card, value, loading }) {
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
          {card.title}
        </div>
      </div>
    </div>
  );
}

// ── Quick action button ─────────────────────────────────────────────────────

function QuickAction({ to, icon: Icon, title, description, accent }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-4 rounded-2xl border border-border bg-surface p-5 shadow-soft hover:shadow-lift hover:border-accent/40 transition-all duration-200"
    >
      <span
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white"
        style={{ background: accent }}
      >
        <Icon className="h-5 w-5" />
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-display text-sm font-semibold text-ink">{title}</p>
        <p className="mt-0.5 text-xs text-ink-muted">{description}</p>
      </div>
      <ArrowRight className="h-4 w-4 text-ink-muted shrink-0 group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
    </Link>
  );
}

// ── Page ────────────────────────────────────────────────────────────────────

export default function AcademyDashboard() {
  const profile = useAuthStore((s) => s.profile);
  const academy = useAuthStore((s) => s.academy);
  const academyId = academy?.id ?? null;

  const [counts, setCounts]   = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!academyId) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      const [active, pending, classes, thisWeek] = await Promise.all([
        getActiveStudentCount(academyId),
        getPendingStudentCount(academyId),
        getClassCount(academyId),
        getActiveThisWeekCount(academyId),
      ]);

      if (cancelled) return;
      const firstErr = active.error || pending.error || classes.error || thisWeek.error;
      if (firstErr) toast.error(firstErr.message);

      setCounts({
        activeStudents:   active.count,
        pendingStudents:  pending.count,
        classes:          classes.count,
        activeThisWeek:   thisWeek.count,
      });
      setLoading(false);
    }

    load();
    const interval = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [academyId]);

  const ownerFirstName = profile?.full_name?.split(' ')[0] ?? 'there';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* ── Header ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
          <span
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white"
            style={{ background: 'linear-gradient(135deg, #0F766E, #14B8A6)' }}
          >
            <Building2 className="h-5 w-5" />
          </span>
          <div>
            <h1
              style={{
                fontFamily: 'Space Grotesk, sans-serif',
                fontSize: '24px',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: '#1A1A2E',
              }}
            >
              {greeting()}, {ownerFirstName}
            </h1>
            <p style={{ marginTop: '2px', fontSize: '13px', color: '#8B89A8' }}>
              {academy?.name ?? 'Your academy'}
              {academy?.city ? ` · ${academy.city}` : ''}
            </p>
          </div>
        </div>

        <span
          style={{
            background: '#FFFFFF',
            border: '1.5px solid #B8EDCF',
            color: '#0F766E',
            fontSize: '11px',
            fontWeight: 700,
            padding: '6px 14px',
            borderRadius: '999px',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          Academy Owner
        </span>
      </div>

      {/* ── KPI cards ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '14px',
        }}
      >
        {KPI_CARDS.map((card) => (
          <KpiCard
            key={card.key}
            card={card}
            loading={loading}
            value={(counts[card.key] ?? 0).toLocaleString()}
          />
        ))}
      </div>

      {/* ── Quick actions ── */}
      <div>
        <h2
          style={{
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontWeight: 700,
            fontSize: '14px',
            color: '#0F172A',
            marginBottom: '14px',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          Quick actions
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '16px',
          }}
        >
          <QuickAction
            to="/academy/classes"
            icon={GraduationCap}
            title="Manage Classes"
            description="Create and organize class groups for grades 9–12."
            accent="linear-gradient(135deg, #10B981, #34D399)"
          />
          <QuickAction
            to="/academy/enroll"
            icon={UserPlus}
            title="Enroll Student"
            description="Register new students and upload payment details."
            accent="linear-gradient(135deg, #0EA5E9, #38BDF8)"
          />
          <QuickAction
            to="/academy/my-students"
            icon={Users}
            title="My Students"
            description="View active student details and copy secret keys."
            accent="linear-gradient(135deg, #6366F1, #818CF8)"
          />
          <QuickAction
            to="/academy/secret-keys"
            icon={KeyRound}
            title="Secret Keys"
            description="Copy or download credentials for student logins."
            accent="linear-gradient(135deg, #F59E0B, #FBBF24)"
          />
        </div>
      </div>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}
