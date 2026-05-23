import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Mail, RefreshCw, LogOut, ShieldOff } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/cn';

const POLL_MS = 60_000;

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

export default function PendingApproval() {
  const navigate       = useNavigate();
  const profile        = useAuthStore((s) => s.profile);
  const refreshSession = useAuthStore((s) => s.refreshSession);
  const signOut        = useAuthStore((s) => s.signOut);

  const [refreshing, setRefreshing] = useState(false);
  const [lastChecked, setLastChecked] = useState(Date.now());
  const pollRef = useRef(null);

  const status          = profile?.status ?? 'pending_approval';
  const rejectionReason = profile?.rejection_reason ?? null;
  const email           = profile?.email ?? '';

  // Auto-redirect when status flips
  useEffect(() => {
    if (!profile) return;
    if (status === 'active') {
      navigate('/dashboard', { replace: true });
    } else if (status === 'suspended') {
      navigate('/account/suspended', { replace: true });
    }
  }, [profile, status, navigate]);

  // Poll every 60s. Also runs once on mount so a freshly-approved user lands
  // in the dashboard without having to wait a full minute.
  useEffect(() => {
    async function check() {
      setRefreshing(true);
      await refreshSession();
      setLastChecked(Date.now());
      setRefreshing(false);
    }

    check();
    pollRef.current = setInterval(check, POLL_MS);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function manualRefresh() {
    if (refreshing) return;
    setRefreshing(true);
    await refreshSession();
    setLastChecked(Date.now());
    setRefreshing(false);
  }

  async function handleSignOut() {
    if (pollRef.current) clearInterval(pollRef.current);
    await signOut();
    navigate('/login', { replace: true });
  }

  // Rejected state (status flipped to rejected isn't possible — status set
  // doesn't include it — but rejection_reason can be filled even while status
  // remains 'pending_approval' to surface a soft-reject before suspension).
  const rejected = !!rejectionReason && status !== 'active';

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center px-6 py-16">
      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md"
      >
        <motion.div variants={item} className="flex justify-center mb-10">
          <Logo variant="full" size="lg" />
        </motion.div>

        {rejected ? (
          <RejectedBlock reason={rejectionReason} />
        ) : (
          <PendingBlock email={email} />
        )}

        <motion.div variants={item} className="mt-8 space-y-3">
          {!rejected && (
            <button
              type="button"
              onClick={manualRefresh}
              disabled={refreshing}
              className={cn(
                'flex items-center justify-center gap-2 w-full rounded-xl border border-border bg-surface px-5 py-3',
                'text-sm font-medium text-ink shadow-soft hover:shadow-lift hover:border-accent/40 transition-all duration-200',
                'disabled:opacity-60 disabled:cursor-not-allowed',
              )}
            >
              <RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} />
              {refreshing ? 'Checking…' : 'Check status now'}
            </button>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center justify-center gap-2 w-full rounded-xl border border-border bg-surface px-5 py-3 text-sm font-medium text-ink-muted shadow-soft hover:shadow-lift hover:text-ink transition-all duration-200"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </motion.div>

        {!rejected && (
          <motion.p variants={item} className="mt-4 text-center text-xs text-ink-muted">
            Auto-checking every minute · last checked{' '}
            {Math.max(0, Math.floor((Date.now() - lastChecked) / 1000))}s ago
          </motion.p>
        )}

        <motion.p variants={item} className="mt-8 text-center text-xs text-ink-muted">
          © {new Date().getFullYear()} Code Nexus Ltd. · PTB Visual Learning
        </motion.p>
      </motion.div>
    </div>
  );
}

// ── Sub-blocks ────────────────────────────────────────────────────────────────

function PendingBlock({ email }) {
  return (
    <>
      <motion.div variants={item} className="flex justify-center mb-6">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-accent/10">
          <Clock className="h-7 w-7 text-accent" aria-hidden="true" />
        </span>
      </motion.div>

      <motion.h1
        variants={item}
        className="text-center font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink"
      >
        Account pending review
      </motion.h1>

      <motion.p
        variants={item}
        className="mt-3 text-center text-sm text-ink-muted leading-relaxed"
      >
        Thanks for signing up! Your account is being reviewed by our team and
        you'll have full access once approved — usually within 24 hours.
      </motion.p>

      {email && (
        <motion.div
          variants={item}
          className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-border bg-surface px-4 py-3 text-sm"
        >
          <Mail className="h-4 w-4 text-ink-muted" />
          <span className="text-ink-muted">We'll email</span>
          <span className="font-medium text-ink">{email}</span>
        </motion.div>
      )}
    </>
  );
}

function RejectedBlock({ reason }) {
  return (
    <>
      <motion.div variants={item} className="flex justify-center mb-6">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-accent-warm/10">
          <ShieldOff className="h-7 w-7 text-accent-warm" aria-hidden="true" />
        </span>
      </motion.div>

      <motion.h1
        variants={item}
        className="text-center font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink"
      >
        Application not approved
      </motion.h1>

      <motion.p
        variants={item}
        className="mt-3 text-center text-sm text-ink-muted leading-relaxed"
      >
        Your account did not pass our review. If you believe this is a mistake,
        please reach out to our support team.
      </motion.p>

      <motion.div
        variants={item}
        className="mt-5 rounded-2xl border border-accent-warm/25 bg-accent-warm/6 px-5 py-4 text-left"
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-accent-warm mb-1">
          Reason provided
        </p>
        <p className="text-sm text-ink">{reason}</p>
      </motion.div>

      <motion.div variants={item} className="mt-5">
        <a
          href="mailto:support@visiolab.pk"
          className="flex items-center justify-center gap-2 w-full rounded-xl border border-border bg-surface px-5 py-3 text-sm font-medium text-ink shadow-soft hover:shadow-lift hover:border-accent/40 transition-all duration-200"
        >
          <Mail className="h-4 w-4 text-ink-muted" />
          Contact support
        </a>
      </motion.div>
    </>
  );
}
