import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserCheck, Users, Building2, GraduationCap, ArrowRight,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import {
  getPendingStudentCount,
  getActiveStudentCount,
  getTotalAcademyCount,
  getAcademyEnrolledStudentCount,
} from '@/lib/queries/adminApproval';
import PendingStudentsList from '@/components/admin/PendingStudentsList';
import RecentAcademies from '@/components/admin/RecentAcademies';
import ApprovalQueue from '@/components/admin/ApprovalQueue';
import { useLanguage } from '@/i18n/LanguageProvider';

// ── KPI configuration ───────────────────────────────────────────────────────

const KPI_CARDS = [
  {
    key: 'pendingApprovals',
    title: 'Pending Student Approvals',
    icon: UserCheck,
    color: '#E8956E',
    bg: '#FFF5F0',
    border: '#FFD8C8',
  },
  {
    key: 'activeStudents',
    title: 'Total Active Students',
    icon: Users,
    color: '#7B5EA7',
    bg: '#F0EDFF',
    border: '#DDD0FF',
  },
  {
    key: 'academies',
    title: 'Total Academies',
    icon: Building2,
    color: '#4A90C4',
    bg: '#F0F8FF',
    border: '#C0DCFF',
  },
  {
    key: 'academyStudents',
    title: 'Academy-Enrolled Students',
    icon: GraduationCap,
    color: '#3A9E6E',
    bg: '#E8F8F0',
    border: '#B8EDCF',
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

// ── Panel wrapper ───────────────────────────────────────────────────────────

function PanelCard({ title, action, children }) {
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
        {action}
      </div>
      {children}
    </div>
  );
}

// ── Page ────────────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const profile = useAuthStore((s) => s.profile);
  const { t } = useLanguage();
  const [counts, setCounts]   = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      const [pending, active, academies, academyStudents] = await Promise.all([
        getPendingStudentCount(),
        getActiveStudentCount(),
        getTotalAcademyCount(),
        getAcademyEnrolledStudentCount(),
      ]);

      if (cancelled) return;

      const firstErr =
        pending.error || active.error || academies.error || academyStudents.error;
      if (firstErr) toast.error(firstErr.message);

      setCounts({
        pendingApprovals: pending.count,
        activeStudents:   active.count,
        academies:        academies.count,
        academyStudents:  academyStudents.count,
      });
      setLoading(false);
    }

    load();
    const interval = setInterval(load, 60_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* ── Header ── */}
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
            {greeting()}, {profile?.full_name?.split(' ')[0] ?? 'Admin'}
          </h1>
          <p style={{ marginTop: '4px', fontSize: '13px', color: '#8B89A8' }}>
            Approve new students and keep the platform healthy.
          </p>
        </div>
        <span
          style={{
            background: '#FFFFFF',
            border: '1.5px solid #EDEDF5',
            color: '#7B5EA7',
            fontSize: '11px',
            fontWeight: 700,
            padding: '6px 14px',
            borderRadius: '999px',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          Super Admin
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

      {/* ── Payment approval queue (institutes + individual students) ── */}
      <PanelCard title={t('approvalQueue.title')}>
        <ApprovalQueue />
      </PanelCard>

      {/* ── Pending students preview ── */}
      <PanelCard
        title="Pending Student Approvals"
        action={
          <Link
            to="/admin/pending-students"
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-display font-semibold text-accent hover:bg-accent/10 transition-colors"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      >
        <PendingStudentsList limit={10} showBulkActions={false} showHeader={false} />
      </PanelCard>

      {/* ── Recent academies ── */}
      <PanelCard title="Recent Academy Signups">
        <RecentAcademies limit={5} />
      </PanelCard>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}
