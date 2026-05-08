import { useState } from 'react';
import { motion } from 'framer-motion';
import { User as UserIcon, Sliders, Shield } from 'lucide-react';
import { cn } from '@/lib/cn';

const TABS = [
  { id: 'profile', label: 'Profile', Icon: UserIcon },
  { id: 'preferences', label: 'Preferences', Icon: Sliders },
  { id: 'account', label: 'Account', Icon: Shield },
];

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
                active === tab.id
                  ? 'text-ink'
                  : 'text-ink-muted hover:text-ink',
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

        <div className="p-12 text-center">
          <p className="text-sm uppercase tracking-[0.18em] text-ink-muted">Coming soon</p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
            {TABS.find((t) => t.id === active)?.label} settings
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            We're polishing this section. You'll be able to manage it from here in a
            future update.
          </p>
        </div>
      </div>
    </div>
  );
}
