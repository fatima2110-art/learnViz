import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, LogOut, User as UserIcon, LayoutDashboard, BookOpen, TrendingUp, Settings, User } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/cn';
import { useLanguage } from '@/i18n/LanguageProvider';

function getInitials(fullName) {
  if (!fullName) return 'U';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? 'U';
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function AvatarMenu() {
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
        className="inline-flex items-center gap-1 rounded-full p-0.5 transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span
          aria-hidden="true"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white font-display text-xs font-semibold"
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
                {profile?.full_name ?? 'Student'}
              </p>
              <p className="truncate text-xs text-ink-muted">{profile?.email}</p>
            </div>
            <Link
              to="/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink hover:bg-canvas"
            >
              <UserIcon className="h-4 w-4 text-ink-muted" /> Profile
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 border-t border-border px-4 py-2 text-sm text-ink hover:bg-canvas"
            >
              <LogOut className="h-4 w-4 text-ink-muted" /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AppLayout() {
  const { t } = useLanguage();

  const NAV_ITEMS = [
    { to: '/dashboard', key: 'sidebar.dashboard', Icon: LayoutDashboard, end: true },
    { to: '/dashboard#subjects', key: 'sidebar.mySubjects', Icon: BookOpen },
    { to: '/progress', key: 'sidebar.progress', Icon: TrendingUp },
    { to: '/settings', key: 'sidebar.settings', Icon: Settings },
    { to: '/profile', key: 'sidebar.profile', Icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      {/* Horizontal Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface/95 backdrop-blur-md px-6 shadow-soft">
        <div className="flex items-center gap-6">
          <Logo />
          <nav className="flex items-center gap-1 md:gap-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-accent/10 text-accent font-semibold'
                      : 'text-ink-muted hover:text-ink hover:bg-ink/5'
                  )
                }
              >
                <item.Icon className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">{t(item.key)}</span>
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <AvatarMenu />
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AppLayout;
