import { useEffect, useState, useRef } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, GraduationCap, Users, UserCheck, KeyRound, Settings,
  LogOut, ExternalLink, Building2, UserPlus, ChevronDown, User as UserIcon
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/cn';
import { Logo } from '@/components/Logo';
import { Navbar } from '@/components/layout/Navbar';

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

function getInitials(fullName) {
  if (!fullName) return 'U';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? 'U';
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function OwnerAvatarMenu() {
  const profile = useAuthStore((s) => s.profile);
  const signOut = useAuthStore((s) => s.signOut);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  async function handleSignOut() {
    setOpen(false);
    const { error } = await signOut();
    if (error) toast.error(error.message);
    else {
      toast.success('Signed out.');
      navigate('/');
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex items-center gap-1 rounded-full p-0.5 transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-premium text-white font-display text-xs font-semibold"
        >
          {getInitials(profile?.full_name)}
        </span>
        <ChevronDown className={cn('h-4 w-4 text-ink-muted transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-border bg-surface shadow-lift z-[100]"
          >
            <div className="border-b border-border px-4 py-3">
              <p className="truncate text-sm font-medium text-ink">
                {profile?.full_name ?? 'Owner'}
              </p>
              <p className="truncate text-xs text-ink-muted">{profile?.email}</p>
            </div>
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-ink hover:bg-canvas"
            >
              <LogOut className="h-4 w-4 text-ink-muted" /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AcademyLayout() {
  const academy = useAuthStore((s) => s.academy);
  const pendingCount = usePendingStudentCount(academy?.id);

  const NAV_ITEMS = [
    { to: '/academy/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/academy/classes', label: 'Classes', icon: GraduationCap },
    { to: '/academy/enroll', label: 'Enroll Students', icon: UserPlus },
    { to: '/academy/my-students', label: 'My Students', icon: Users },
    { to: '/academy/pending-students', label: 'Pending Students', icon: UserCheck, badge: pendingCount },
    { to: '/academy/secret-keys', label: 'Secret Keys', icon: KeyRound },
    { to: '/academy/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#F8FAFC' }}>
      {/* Standard Public Site Navbar */}
      <Navbar />

      {/* Content wrapper */}
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-6 py-6">
          
          {/* Horizontal Academy Navigation (no bg, border bottom only) */}
          <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-slate-200/60 pb-1.5 mb-8">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-all duration-200 shrink-0 border-b-2',
                    isActive
                      ? 'text-brand-600 font-bold border-brand-500'
                      : 'text-slate-500 hover:text-slate-800 border-transparent'
                  )
                }
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span className="ml-1 bg-brand-100 text-brand-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Page Content */}
          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
