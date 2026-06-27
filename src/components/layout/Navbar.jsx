import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { Menu, X, ChevronDown, LayoutDashboard, User, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/cn';
import { useLanguage } from '@/i18n/LanguageProvider';
import { LanguageToggle } from '@/i18n/LanguageToggle';

const NAV_LINKS = [
  { to: '/', key: 'nav.home' },
  { to: '/subjects', key: 'nav.subjects' },
  { to: '/pricing', key: 'nav.pricing' },
  { to: '/about', key: 'nav.about' },
];

function getInitials(fullName) {
  if (!fullName) return 'U';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? 'U';
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function DesktopNavLinks({ onActiveLayoutId = 'navbar-active' }) {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const { t } = useLanguage();

  function handleSubjectsClick(e) {
    e.preventDefault();
    navigate(user ? '/dashboard' : '/login');
  }

  return (
    <nav className="hidden lg:flex items-center gap-1">
      {NAV_LINKS.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          onClick={link.to === '/subjects' ? handleSubjectsClick : undefined}
          className={({ isActive }) =>
            cn(
              'relative px-4 py-2 text-sm font-medium transition-colors duration-200 rounded-lg',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
              isActive ? 'text-accent' : 'text-ink-muted hover:text-ink',
            )
          }
          end={link.to === '/'}
        >
          {({ isActive }) => (
            <>
              <span className="relative z-10">{t(link.key)}</span>
              {isActive && (
                <motion.span
                  layoutId={onActiveLayoutId}
                  className="absolute left-3 right-3 -bottom-0.5 h-0.5 rounded-full bg-accent"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function AvatarDropdown() {
  const profile = useAuthStore((s) => s.profile);
  const signOut = useAuthStore((s) => s.signOut);
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === 'Escape') { setOpen(false); return; }
      if (!menuRef.current) return;
      const items = Array.from(menuRef.current.querySelectorAll('[role="menuitem"]'));
      const idx = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[Math.min(idx + 1, items.length - 1)]?.focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[Math.max(idx - 1, 0)]?.focus(); }
      if (e.key === 'Home') { e.preventDefault(); items[0]?.focus(); }
      if (e.key === 'End') { e.preventDefault(); items[items.length - 1]?.focus(); }
    }
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => {
        const items = menuRef.current?.querySelectorAll('[role="menuitem"]');
        items?.[0]?.focus();
      }, 40);
      return () => clearTimeout(t);
    }
    return undefined;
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

  const initials = getInitials(profile?.full_name);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full pl-1 pr-2 py-1 transition-colors',
          'hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
        )}
      >
        <span
          aria-hidden="true"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-accent text-white font-display text-sm font-semibold"
        >
          {initials}
        </span>
        <ChevronDown
          className={cn('h-4 w-4 text-ink-muted transition-transform duration-200', open && 'rotate-180')}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            role="menu"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 mt-2 w-56 rounded-2xl border border-border bg-surface shadow-lift overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-border">
              <p className="text-sm font-medium text-ink truncate">
                {profile?.full_name ?? t('nav.student')}
              </p>
              <p className="text-xs text-ink-muted truncate">{profile?.email}</p>
            </div>
            <div className="py-1.5">
              <Link
                to="/dashboard"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/50 focus-visible:bg-canvas"
              >
                <LayoutDashboard className="h-4 w-4 text-ink-muted" /> {t('nav.dashboard')}
              </Link>
              <Link
                to="/profile"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/50 focus-visible:bg-canvas"
              >
                <User className="h-4 w-4 text-ink-muted" /> {t('nav.profile')}
              </Link>
            </div>
            <div className="border-t border-border py-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={handleSignOut}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/50 focus-visible:bg-canvas"
              >
                <LogOut className="h-4 w-4 text-ink-muted" /> {t('nav.signOut')}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileDrawer({ open, onClose }) {
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const signOut = useAuthStore((s) => s.signOut);
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  async function handleSignOut() {
    onClose();
    const { error } = await signOut();
    if (error) toast.error(error.message);
    else {
      toast.success('Signed out.');
      navigate('/');
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
            aria-hidden="true"
          />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t('nav.mainMenu')}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xs flex-col bg-surface shadow-lift lg:hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <Logo to={null} />
              <button
                type="button"
                onClick={onClose}
                aria-label={t('nav.closeMenu')}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4">
              <div className="mb-4 flex justify-center">
                <LanguageToggle tone="light" />
              </div>
              <ul className="space-y-1">
                {NAV_LINKS.map((link) => (
                  <li key={link.to}>
                    <NavLink
                      to={link.to}
                      onClick={(e) => {
                        if (link.to === '/subjects') {
                          e.preventDefault();
                          navigate(user ? '/dashboard' : '/login');
                        }
                        onClose();
                      }}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center px-3 py-2.5 text-base font-medium rounded-lg transition-colors',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                          isActive
                            ? 'bg-accent/10 text-accent'
                            : 'text-ink hover:bg-canvas',
                        )
                      }
                    >
                      {t(link.key)}
                    </NavLink>
                  </li>
                ))}
              </ul>

              {user && (
                <>
                  <div className="my-4 border-t border-border" />
                  <ul className="space-y-1">
                    <li>
                      <NavLink
                        to="/dashboard"
                        onClick={onClose}
                        className="flex items-center gap-2.5 px-3 py-2.5 text-base font-medium text-ink rounded-lg hover:bg-canvas"
                      >
                        <LayoutDashboard className="h-4 w-4 text-ink-muted" /> {t('nav.dashboard')}
                      </NavLink>
                    </li>
                    <li>
                      <NavLink
                        to="/profile"
                        onClick={onClose}
                        className="flex items-center gap-2.5 px-3 py-2.5 text-base font-medium text-ink rounded-lg hover:bg-canvas"
                      >
                        <User className="h-4 w-4 text-ink-muted" /> {t('nav.profile')}
                      </NavLink>
                    </li>
                  </ul>
                </>
              )}
            </nav>

            <div className="border-t border-border px-5 py-4">
              {user ? (
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white font-display text-sm font-semibold shrink-0"
                  >
                    {getInitials(profile?.full_name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink truncate">
                      {profile?.full_name ?? t('nav.student')}
                    </p>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="text-xs text-ink-muted hover:text-ink inline-flex items-center gap-1"
                    >
                      <LogOut className="h-3 w-3" /> {t('nav.signOut')}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link to="/login" onClick={onClose}>
                    <Button variant="ghost" size="sm" className="w-full">
                      {t('nav.signIn')}
                    </Button>
                  </Link>
                  <Link to="/signup" onClick={onClose}>
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full text-white"
                      style={{
                        background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
                        boxShadow: '0 4px 12px rgba(16,185,129,0.2)',
                      }}
                    >
                      {t('nav.getStarted')}
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function Navbar() {
  const user = useAuthStore((s) => s.user);
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const { t } = useLanguage();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 24);
  });

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  return (
    <>
      <motion.header
        className={cn(
          'sticky top-0 z-30 w-full transition-[background-color,backdrop-filter,box-shadow,border-color] duration-300 ease-out',
          scrolled
            ? 'border-b'
            : 'border-b border-transparent',
        )}
        style={{
          background: scrolled
            ? 'rgba(255,255,255,0.95)'
            : 'rgba(255,255,255,0.7)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottomColor: scrolled
            ? 'rgba(16,185,129,0.1)'
            : 'transparent',
          boxShadow: scrolled
            ? '0 1px 24px rgba(16,185,129,0.06)'
            : 'none',
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-2">
          {/* Left — Logo */}
          <div className="flex items-center">
            <Logo variant="full" size="md" />
          </div>

          {/* Center — Desktop nav links */}
          <DesktopNavLinks />

          {/* Right — Auth controls */}
          <div className="flex items-center gap-2">
            <div className="hidden lg:flex items-center gap-2">
              <LanguageToggle tone="light" />
              {user ? (
                <AvatarDropdown />
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="ghost" size="sm">{t('nav.signIn')}</Button>
                  </Link>
                  <Link to="/signup">
                    <Button
                      variant="primary"
                      size="sm"
                      className="text-white"
                      style={{
                        background: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
                        boxShadow: '0 4px 12px rgba(16,185,129,0.2)',
                      }}
                    >
                      {t('nav.getStarted')}
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t('nav.openMenu')}
              aria-expanded={drawerOpen}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={drawerOpen ? 'x' : 'menu'}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex"
                >
                  {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>
      </motion.header>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}

export default Navbar;
