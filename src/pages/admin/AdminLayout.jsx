import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard, BookOpen, List, FileText, Users, CreditCard,
  BarChart2, GraduationCap, LogOut, ExternalLink, ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { supabase } from '@/lib/supabase';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/cn';

function AdminNavLink({ to, end = false, icon: Icon, children, indent = false, badge }) {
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
          indent && 'text-xs pl-4',
          isActive
            ? ''
            : 'text-ink-muted hover:text-ink hover:bg-ink/5'
        )
      }
    >
      <Icon className={cn('h-4 w-4 shrink-0', indent && 'h-3.5 w-3.5')} />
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

function usePendingGradeRequestCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchCount() {
      const { count: c, error } = await supabase
        .from('grade_change_requests')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending');
      if (cancelled) return;
      if (error) {
        // Table may not be migrated yet — keep zero, don't toast.
        return;
      }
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

function AdminSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const profile = useAuthStore((s) => s.profile);
  const signOut = useAuthStore((s) => s.signOut);
  const [contentOpen, setContentOpen] = useState(
    location.pathname.startsWith('/admin/content')
  );
  const pendingGradeCount = usePendingGradeRequestCount();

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
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-3.5 border-b border-border">
        <Logo />
        <span className="text-[10px] font-bold uppercase tracking-wider text-accent-warm bg-accent-warm/10 px-1.5 py-0.5 rounded">
          Admin
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-2.5 space-y-0.5">
        <AdminNavLink to="/admin" end icon={LayoutDashboard}>
          Dashboard
        </AdminNavLink>

        {/* Content group */}
        <button
          type="button"
          onClick={() => setContentOpen((v) => !v)}
          style={
            location.pathname.startsWith('/admin/content')
              ? {
                  background: '#F0EDFF',
                  color: '#7B5EA7',
                  borderRight: '3px solid #A78BFA',
                  fontWeight: 700,
                }
              : undefined
          }
          className={cn(
            'w-full flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
            location.pathname.startsWith('/admin/content')
              ? ''
              : 'text-ink-muted hover:text-ink hover:bg-ink/5'
          )}
        >
          <BookOpen className="h-4 w-4 shrink-0" />
          <span className="flex-1 text-left">Content</span>
          <ChevronRight
            className={cn(
              'h-3.5 w-3.5 transition-transform duration-200',
              contentOpen && 'rotate-90'
            )}
          />
        </button>

        <AnimatePresence initial={false}>
          {contentOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="ml-3 pl-2.5 border-l border-border space-y-0.5 py-1">
                <AdminNavLink to="/admin/content/subjects" icon={BookOpen} indent>
                  Subjects
                </AdminNavLink>
                <AdminNavLink to="/admin/content/chapters" icon={List} indent>
                  Chapters
                </AdminNavLink>
                <AdminNavLink to="/admin/content/topics" icon={FileText} indent>
                  Topics
                </AdminNavLink>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AdminNavLink to="/admin/users" icon={Users}>
          Users
        </AdminNavLink>
        <AdminNavLink
          to="/admin/grade-requests"
          icon={GraduationCap}
          badge={pendingGradeCount}
        >
          Grade Requests
        </AdminNavLink>
        <AdminNavLink to="/admin/subscriptions" icon={CreditCard}>
          Subscriptions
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

export default function AdminLayout() {
  return (
    <div className="h-screen overflow-hidden flex" style={{ background: '#F2EDFF' }}>
      <div className="hidden lg:block shrink-0 h-full">
        <AdminSidebar />
      </div>
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
