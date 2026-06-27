import { motion } from 'framer-motion';
import { ShieldOff, LogOut, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Logo } from '@/components/Logo';

const item = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};

export default function SuspendedAccount() {
  const navigate    = useNavigate();
  const academy     = useAuthStore((s) => s.academy);
  const signOut     = useAuthStore((s) => s.signOut);

  const reason = academy?.suspension_reason ?? null;

  async function handleSignOut() {
    await signOut();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center px-6 py-16">
      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md text-center"
      >
        {/* Logo */}
        <motion.div variants={item} className="flex justify-center mb-10">
          <Logo variant="full" size="lg" />
        </motion.div>

        {/* Icon */}
        <motion.div variants={item} className="flex justify-center mb-6">
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-accent-warm/10">
            <ShieldOff className="h-7 w-7 text-accent-warm" aria-hidden="true" />
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          variants={item}
          className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink"
        >
          Account suspended
        </motion.h1>

        {/* Body */}
        <motion.p variants={item} className="mt-3 text-sm text-ink-muted leading-relaxed">
          Your academy account has been suspended and is no longer accessible.
        </motion.p>

        {reason && (
          <motion.div
            variants={item}
            className="mt-5 rounded-2xl border border-accent-warm/25 bg-accent-warm/6 px-5 py-4 text-left"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-warm mb-1">
              Reason provided
            </p>
            <p className="text-sm text-ink">{reason}</p>
          </motion.div>
        )}

        {/* Support CTA */}
        <motion.div variants={item} className="mt-8 space-y-3">
          <a
            href="mailto:support@learnvis.pk"
            className="flex items-center justify-center gap-2 w-full rounded-xl border border-border bg-surface px-5 py-3 text-sm font-medium text-ink shadow-soft hover:shadow-lift hover:border-accent/40 transition-all duration-200"
          >
            <Mail className="h-4 w-4 text-ink-muted" />
            Contact support
          </a>

          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center justify-center gap-2 w-full rounded-xl border border-border bg-surface px-5 py-3 text-sm font-medium text-ink-muted shadow-soft hover:shadow-lift hover:text-ink transition-all duration-200"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </motion.div>

        <motion.p variants={item} className="mt-10 text-xs text-ink-muted">
          © {new Date().getFullYear()} Code Nexus Ltd. · PTB Visual Learning
        </motion.p>
      </motion.div>
    </div>
  );
}
