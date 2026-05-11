import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  TrendingUp,
  Settings,
  Sparkles,
  LogOut,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/dashboard#subjects', label: 'My Subjects', Icon: BookOpen, hashMatch: true },
  { to: '/progress', label: 'Progress', Icon: TrendingUp },
  { to: '/settings', label: 'Settings', Icon: Settings },
];

function getInitials(fullName) {
  if (!fullName) return 'U';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? 'U';
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function NavItem({ item, onNavigate }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) => {
        // For hash routes ("My Subjects" → /dashboard#subjects), NavLink only
        // matches the path part. We let "Dashboard" claim the active state for
        // /dashboard and never highlight the hash sibling.
        const claim = item.hashMatch ? false : isActive;
        return cn(
          'relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
          claim
            ? 'bg-accent/10 text-accent'
            : 'text-ink-muted hover:bg-canvas hover:text-ink',
        );
      }}
    >
      {({ isActive }) => {
        const claim = item.hashMatch ? false : isActive;
        return (
          <>
            {claim && (
              <motion.span
                layoutId="sidebar-active-bar"
                aria-hidden="true"
                className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-accent"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            <item.Icon className="h-5 w-5 shrink-0" />
            <span>{item.label}</span>
          </>
        );
      }}
    </NavLink>
  );
}

function UpgradeCard() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-accent/5 via-surface to-accent-warm/5 p-5">
      <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent-warm/15 text-accent-warm">
        <Sparkles className="h-5 w-5" />
      </div>
      <h4 className="mt-3 font-display text-base font-semibold tracking-tight text-ink">
        Go Premium
      </h4>
      <p className="mt-1 text-xs text-ink-muted leading-relaxed">
        Unlock all topics &amp; animations.
      </p>
      <NavLink to="/pricing" className="mt-4 block">
        <Button variant="primary" size="sm" className="w-full">
          Upgrade
        </Button>
      </NavLink>
    </div>
  );
}

export function Sidebar({ onNavigate }) {
  const profile = useAuthStore((s) => s.profile);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const isPremium = useAuthStore((s) => s.isPremium);
  const signOut = useAuthStore((s) => s.signOut);
  const navigate = useNavigate();

  const initials = getInitials(profile?.full_name);

  async function handleSignOut() {
    if (onNavigate) onNavigate();
    const { error } = await signOut();
    if (error) toast.error(error.message);
    else {
      toast.success('Signed out.');
      navigate('/');
    }
  }

  return (
    <aside className="flex h-full w-64 flex-col bg-surface border-r border-border">
      {/* User card */}
      <div className="border-b border-border p-6">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-white font-display text-base font-semibold"
          >
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-semibold tracking-tight text-ink truncate">
              {profile?.full_name ?? 'Student'}
            </p>
            <p className="text-xs text-ink-muted truncate">
              {profile?.class_level ? `Class ${profile.class_level} student` : 'Student'}
            </p>
          </div>
        </div>

        {(isAdmin || isPremium) && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {isAdmin && <Badge variant="warm">Admin</Badge>}
            {isPremium && <Badge variant="premium">Premium</Badge>}
          </div>
        )}

        <button
          type="button"
          onClick={handleSignOut}
          className="mt-4 inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavItem item={item} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      </nav>

      {/* Upgrade card — hidden for premium and admin */}
      {!isPremium && !isAdmin && (
        <div className="p-4">
          <UpgradeCard />
        </div>
      )}
    </aside>
  );
}

export default Sidebar;
