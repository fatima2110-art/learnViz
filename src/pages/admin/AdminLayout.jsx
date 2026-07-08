import { useEffect, useState, useRef } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Building2, Users, BookOpen, BarChart2,
  LogOut, ExternalLink, ChevronDown, User as UserIcon, Clapperboard, FlaskConical
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { cn } from '@/lib/cn';
import { Logo } from '@/components/Logo';

function getInitials(fullName) {
  if (!fullName) return 'A';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? 'A';
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function AdminAvatarMenu() {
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
        className="inline-flex items-center gap-1 rounded-full p-0.5 transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-purple-600 text-white font-display text-xs font-semibold"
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
                {profile?.full_name ?? 'Admin'}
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

export default function AdminLayout() {
  const NAV_ITEMS = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/academies', label: 'Academies', icon: Building2 },
    { to: '/admin/users', label: 'Users', icon: Users },
    {to: '/admin/engine', label: 'Engine', icon: Clapperboard},
    {to: '/admin/animations', label: 'Animations', icon: Clapperboard},
    {to: '/admin/simulations', label: 'Simulations', icon: FlaskConical},
    {to: '/admin/simulations/new', label: 'Generate Sim', icon: FlaskConical},
    {to: '/admin/analytics', label: 'Analytics', icon: BarChart2},
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#F2EDFF' }}>
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface/95 backdrop-blur-md px-6 shadow-soft">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 shrink-0">
            <Logo />
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 bg-purple-100 px-1.5 py-0.5 rounded">
              Admin
            </span>
          </div>
          <nav className="flex items-center gap-1 md:gap-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 shrink-0',
                    isActive
                      ? 'bg-purple-100 text-purple-800 font-semibold'
                      : 'text-ink-muted hover:text-ink hover:bg-ink/5'
                  )
                }
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <Link
            to="/dashboard"
            className="hidden md:flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Student App
          </Link>
          <AdminAvatarMenu />
        </div>
      </header>

      {/* Content wrapper */}
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
