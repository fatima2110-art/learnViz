import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, UserCheck, Building2, Users, BookOpen, BarChart2,
  LogOut, ExternalLink,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { supabase } from '@/lib/supabase';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/cn';

// ── Pending-approval count, polled so the badge stays roughly live ─────────

function usePendingStudentCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchCount() {
      const { count: c, error } = await supabase
        .from('users')
        .select('id', { count: 'exact', head: true })
        .eq('role', 'student')
        .is('academy_id', null)
        .eq('status', 'pending_approval');
      if (cancelled) return;
      if (error) return; // silent — sidebar isn't the place to surface DB errors
      setCount(c ?? 0);
    }

    fetchCount();
    const interval = setInterval(fetchCount, 60_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return count;
}

// ── NavLink with optional badge ────────────────────────────────────────────

function AdminNavLink({ to, end = false, icon: Icon, children, badge }) {
  return (
    <NavLink
      to={to}
      end={end}
      style={({ isActive }) =>
        isActive
          ? {
              background: '#F0EDFF',
              color: '#7B5EA7',
              borderRight: '3px solid #A78BFA',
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

// ── Sidebar ────────────────────────────────────────────────────────────────

export default function AdminSidebar() {
  const navigate = useNavigate();
  const profile  = useAuthStore((s) => s.profile);
  const signOut  = useAuthStore((s) => s.signOut);
  const pendingCount = usePendingStudentCount();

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
      {/* Logo + badge */}
      <div className="flex items-center gap-2 px-4 py-3.5 border-b border-border">
        <Logo />
        <span className="text-[10px] font-bold uppercase tracking-wider text-accent-warm bg-accent-warm/10 px-1.5 py-0.5 rounded">
          Admin
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-2.5 space-y-0.5">
        <AdminNavLink to="/admin/dashboard" icon={LayoutDashboard}>
          Dashboard
        </AdminNavLink>

        <AdminNavLink
          to="/admin/pending-students"
          icon={UserCheck}
          badge={pendingCount}
        >
          Pending Students
        </AdminNavLink>

        <AdminNavLink to="/admin/academies" icon={Building2}>
          Academies
        </AdminNavLink>

        <AdminNavLink to="/admin/users" icon={Users}>
          Users
        </AdminNavLink>

        <AdminNavLink to="/admin/content/subjects" icon={BookOpen}>
          Content
        </AdminNavLink>

        <AdminNavLink to="/admin/analytics" icon={BarChart2}>
          Analytics
        </AdminNavLink>
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-2.5 space-y-0.5">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-ink-muted hover:text-ink hover:bg-ink/5 transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Student App
        </Link>
        <div className="px-3 py-1.5">
          <p className="text-xs font-medium text-ink truncate">
            {profile?.full_name ?? 'Admin'}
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
