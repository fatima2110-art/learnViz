import { useState } from 'react';
import { motion } from 'framer-motion';
import { User as UserIcon, Sliders, Shield } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';

const TABS = [
  { id: 'profile', label: 'Profile', Icon: UserIcon },
  { id: 'preferences', label: 'Preferences', Icon: Sliders },
  { id: 'account', label: 'Account', Icon: Shield },
];

function ProfileTab() {
  const profile = useAuthStore((s) => s.profile);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const isAdmin = profile?.role === 'admin';

  const [form, setForm] = useState({
    full_name: profile?.full_name ?? '',
    email: profile?.email ?? '',
    class_level: profile?.class_level ?? 9,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const updates = { full_name: form.full_name };
    if (!isAdmin) updates.class_level = Number(form.class_level);
    const { error } = await updateProfile(updates);
    setSaving(false);
    if (error) {
      toast.error(error.message ?? "Couldn't save profile");
      return;
    }
    setSaved(true);
    toast.success('Profile updated');
    setTimeout(() => setSaved(false), 2000);
  }

  const initial = form.full_name?.charAt(0)?.toUpperCase() ?? '?';

  return (
    <form onSubmit={handleSave} style={{ padding: '24px', maxWidth: '480px' }}>
      <h3 style={{ fontWeight: 700, fontSize: '16px', color: '#2D2B55', marginBottom: '20px' }}>
        Edit Profile
      </h3>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          marginBottom: '20px',
        }}
      >
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #A78BFA, #C4B5FD)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 800,
            fontSize: '26px',
            flexShrink: 0,
          }}
        >
          {initial}
        </div>
        {isAdmin && (
          <span
            style={{
              fontSize: '11px',
              color: '#7B5EA7',
              fontWeight: 700,
              background: '#F0EDFF',
              padding: '4px 12px',
              borderRadius: '999px',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            Admin
          </span>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: '#6B7280',
              display: 'block',
              marginBottom: '6px',
            }}
          >
            Full Name
          </label>
          <input
            value={form.full_name}
            onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
            style={{
              width: '100%',
              padding: '10px 14px',
              border: '1.5px solid #EDEDF5',
              borderRadius: '10px',
              fontSize: '14px',
              color: '#1A1A2E',
              outline: 'none',
              background: 'white',
            }}
            placeholder="Your full name"
          />
        </div>

        <div>
          <label
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: '#6B7280',
              display: 'block',
              marginBottom: '6px',
            }}
          >
            Email (read-only)
          </label>
          <input
            value={form.email}
            readOnly
            style={{
              width: '100%',
              padding: '10px 14px',
              border: '1.5px solid #F3F4F6',
              borderRadius: '10px',
              fontSize: '14px',
              color: '#9CA3AF',
              background: '#F9FAFB',
              outline: 'none',
            }}
          />
        </div>

        {!isAdmin && (
          <div>
            <label
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: '#6B7280',
                display: 'block',
                marginBottom: '6px',
              }}
            >
              Class Level
            </label>
            <select
              value={form.class_level}
              onChange={(e) => setForm((f) => ({ ...f, class_level: e.target.value }))}
              style={{
                width: '100%',
                padding: '10px 14px',
                border: '1.5px solid #EDEDF5',
                borderRadius: '10px',
                fontSize: '14px',
                color: '#1A1A2E',
                background: 'white',
                outline: 'none',
              }}
            >
              {[9, 10, 11, 12].map((c) => (
                <option key={c} value={c}>
                  Class {c}
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          style={{
            background: saved ? '#3A9E6E' : '#7B5EA7',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            padding: '11px 24px',
            fontSize: '13px',
            fontWeight: 700,
            cursor: saving ? 'wait' : 'pointer',
            transition: 'background 0.2s',
            alignSelf: 'flex-start',
            opacity: saving ? 0.7 : 1,
          }}
        >
          {saving ? 'Saving…' : saved ? '✓ Saved!' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

function PlaceholderTab({ label }) {
  return (
    <div className="p-12 text-center">
      <p className="text-sm uppercase tracking-[0.18em] text-ink-muted">Coming soon</p>
      <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
        {label} settings
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
        We're polishing this section. You'll be able to manage it from here in a
        future update.
      </p>
    </div>
  );
}

export default function Settings() {
  const [active, setActive] = useState('profile');

  return (
    <div>
      <header className="mb-8">
        <p className="text-xs uppercase tracking-[0.18em] text-accent font-medium">
          Settings
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Your settings
        </h1>
        <p className="mt-2 text-base text-ink-muted">
          Profile, preferences, and account controls.
        </p>
      </header>

      <div className="rounded-3xl border border-border bg-surface overflow-hidden">
        <div role="tablist" className="flex border-b border-border overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active === tab.id}
              onClick={() => setActive(tab.id)}
              className={cn(
                'relative inline-flex items-center gap-2 px-5 py-4 text-sm font-medium transition-colors whitespace-nowrap',
                'focus-visible:outline-none focus-visible:bg-canvas',
                active === tab.id ? 'text-ink' : 'text-ink-muted hover:text-ink',
              )}
            >
              <tab.Icon className="h-4 w-4" />
              {tab.label}
              {active === tab.id && (
                <motion.span
                  layoutId="settings-active-tab"
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accent"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
            </button>
          ))}
        </div>

        {active === 'profile' ? (
          <ProfileTab />
        ) : (
          <PlaceholderTab label={TABS.find((t) => t.id === active)?.label ?? ''} />
        )}
      </div>
    </div>
  );
}
