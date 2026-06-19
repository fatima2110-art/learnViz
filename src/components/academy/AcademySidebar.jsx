import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, GraduationCap, Users, UserCheck, KeyRound, Settings,
  LogOut, ExternalLink, Building2, UserPlus,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/cn';

// ── Pending-student badge (academy-scoped) ──────────────────────────────────

function usePendingStudentCount(academyId) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!academyId) return;
    let cancelled = false;

    async function fetchCount() {
      const { count: c, error } = await supabase
        .from('users')
        .select('id', { count: 'exact', head: true })
        .eq('academy_id', academyId)
        .eq('role', 'student')
        .eq('approval_status', 'pending_payment');
      if (cancelled || error) return;
      setCount(c ?? 0);
    }

    fetchCount();
    const interval = setInterval(fetchCount, 60_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [academyId]);

  return count;
}

// ── NavLink with optional badge ─────────────────────────────────────────────

function AcademyNavLink({ to, end = false, icon: Icon, children, badge }) {
  return (
    <NavLink
      to={to}
      end={end}
      style={({ isActive }) =>
        isActive
          ? {
              background: '#E8F8F0',
              color: '#0F766E',
              borderRight: '3px solid #0F766E',
              fontWeight: 700,
            }
          : undefined
      }
      className={({ isActive }) =>
        cn(
          'flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
          isActive ? '' : 'text-ink-muted hover:text-ink hover:bg-ink/5',
        )
      }
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="flex-1">{children}</span>
      {badge > 0 && (
        <span
          style={{
            background: '#E8956E',
            color: 'white',
            fontSize: '10px',
            fontWeight: 700,
            padding: '1px 7px',
            borderRadius: '999px',
            minWidth: '18px',
            textAlign: 'center',
            lineHeight: '14px',
          }}
        >
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </NavLink>
  );
}

// ── Sidebar ─────────────────────────────────────────────────────────────────

export default function AcademySidebar() {
  const navigate = useNavigate();
  const profile  = useAuthStore((s) => s.profile);
  const academy  = useAuthStore((s) => s.academy);
  const signOut  = useAuthStore((s) => s.signOut);
  const pendingCount = usePendingStudentCount(academy?.id);

  async function handleSignOut() {
    const { error } = await signOut();
    if (error) toast.error(error.message);
    else navigate('/');
  }

  return (
    <aside
      className="w-56 h-full flex flex-col bg-surface"
      style={{ borderRight: '1.5px solid #EDEDF5' }}
    >
      {/* Header: academy identity */}
      <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-border">
        <span
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
          style={{ background: 'linear-gradient(135deg, #0F766E, #14B8A6)' }}
        >
          <Building2 className="h-4.5 w-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-ink truncate leading-tight">
            {academy?.name ?? 'Your Academy'}
          </p>
          <p className="text-[10px] font-bold uppercase tracking-wider text-premium">
            Academy
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-2.5 space-y-0.5">
        <AcademyNavLink to="/academy/dashboard" icon={LayoutDashboard}>
          Dashboard
        </AcademyNavLink>

        <AcademyNavLink to="/academy/classes" icon={GraduationCap}>
          Classes
        </AcademyNavLink>

        <AcademyNavLink to="/academy/enroll" icon={UserPlus}>
          Enroll Students
        </AcademyNavLink>

        <AcademyNavLink to="/academy/my-students" icon={Users}>
          My Students
        </AcademyNavLink>

        <AcademyNavLink
          to="/academy/pending-students"
          icon={UserCheck}
          badge={pendingCount}
        >
          Pending Students
        </AcademyNavLink>

        <AcademyNavLink to="/academy/secret-keys" icon={KeyRound}>
          Secret Keys
        </AcademyNavLink>

        <AcademyNavLink to="/academy/settings" icon={Settings}>
          Settings
        </AcademyNavLink>
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-2.5 space-y-0.5">
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-ink-muted hover:text-ink hover:bg-ink/5 transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Public site
        </Link>
        <div className="px-3 py-1.5">
          <p className="text-xs font-medium text-ink truncate">
            {profile?.full_name ?? 'Owner'}
          </p>
          <p className="text-[11px] text-ink-muted truncate">{profile?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-ink-muted hover:text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
