import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  TrendingUp,
  Settings,
  User,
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
  { to: '/profile', label: 'Profile', Icon: User },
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
      style={({ isActive }) => {
        const claim = item.hashMatch ? false : isActive;
        return {
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '10px 14px',
          borderRadius: '10px',
          fontSize: '14px',
          textDecoration: 'none',
          transition: 'background .15s, color .15s',
          background: claim ? '#F0EDFF' : 'transparent',
          color: claim ? '#7B5EA7' : '#6B7280',
          fontWeight: claim ? 600 : 500,
          borderRight: claim ? '3px solid #A78BFA' : '3px solid transparent',
        };
      }}
      className={({ isActive }) => {
        const claim = item.hashMatch ? false : isActive;
        return cn(
          'group relative',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400',
          !claim && 'hover:!bg-[#F9FAFB]',
        );
      }}
    >
      {({ isActive }) => {
        const claim = item.hashMatch ? false : isActive;
        return (
          <>
            <item.Icon
              className="h-5 w-5 shrink-0"
              style={{ color: claim ? '#7B5EA7' : '#9CA3AF' }}
            />
            <span>{item.label}</span>
          </>
        );
      }}
    </NavLink>
  );
}

function UpgradeCard() {
  return (
    <div
      className="relative overflow-hidden rounded-2xl p-5 text-white shadow-card"
      style={{ background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)' }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-3 -bottom-4 text-[5rem] leading-none opacity-20 select-none"
      >
        ✨
      </div>
      <div className="relative">
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur text-white">
          <Sparkles className="h-5 w-5" />
        </div>
        <h4 className="mt-3 font-display text-base font-bold tracking-tight">
          Go Premium
        </h4>
        <p className="mt-1 text-xs text-white/90 leading-relaxed">
          Unlock all topics &amp; animations.
        </p>
        <NavLink to="/pricing" className="mt-4 block">
          <Button variant="secondary" size="sm" className="w-full bg-white text-purple-700 hover:bg-white/90 border-0">
            Upgrade
          </Button>
        </NavLink>
      </div>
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
    <aside className="flex h-full w-64 flex-col bg-white border-r border-slate-200">
      {/* User card */}
      <div className="border-b border-slate-200 p-6">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display text-base font-bold text-white shadow-sm"
            style={{ background: 'linear-gradient(135deg, #EC4899 0%, #F43F5E 100%)' }}
          >
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-bold tracking-tight text-slate-800 truncate">
              {profile?.full_name ?? 'Student'}
            </p>
            {profile?.role === 'admin' ? (
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '11px',
                  color: '#7B5EA7',
                  fontWeight: 600,
                  background: '#F0EDFF',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  marginTop: '2px',
                }}
              >
                Admin
              </span>
            ) : (
              <p className="text-xs text-slate-500 truncate">
                {profile?.class_level ? `Class ${profile.class_level} student` : 'Student'}
              </p>
            )}
          </div>
        </div>

        {isPremium && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Badge variant="premium">Premium</Badge>
          </div>
        )}

        <button
          type="button"
          onClick={handleSignOut}
          className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors focus-visible:outline-none focus-visible:text-slate-800"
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

      {/* Upgrade card */}
      {!isPremium && !isAdmin && (
        <div className="p-4">
          <UpgradeCard />
        </div>
      )}
    </aside>
  );
}

export default Sidebar;
