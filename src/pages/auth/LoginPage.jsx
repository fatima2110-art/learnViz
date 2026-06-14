import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, KeyRound, X, ArrowLeft, Building2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { Logo } from '@/components/Logo';
import { AuthIllustration } from '@/components/auth/AuthIllustration';
import { SecretKeyLogin } from '@/components/auth/SecretKeyLogin';
import { EmailLogin } from '@/components/auth/EmailLogin';
import { useLanguage } from '@/i18n/LanguageProvider';
import { getPostLoginRedirect, isPathAllowedForRole } from '@/lib/auth';
import { cn } from '@/lib/cn';

const fadeInUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

const containerStagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.04 },
  },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const [mode, setMode] = useState('role-select'); // 'role-select' | 'secret-key' | 'email'

  const requestedRedirect = location.state?.from?.pathname || null;

  function routeAfterLogin() {
    const { profile, academy } = useAuthStore.getState();
    // Honor a saved deep-link only when it belongs to this user's role area;
    // otherwise fall back to the role's own dashboard.
    const roleHome = getPostLoginRedirect(profile, academy);
    const target =
      requestedRedirect && isPathAllowedForRole(profile?.role, requestedRedirect)
        ? requestedRedirect
        : roleHome;
    toast.success('Welcome back!');
    navigate(target, { replace: true });
  }

  function selectRole(role) {
    setMode(role === 'student' ? 'secret-key' : 'email');
  }

  function backToRoleSelect() {
    setMode('role-select');
  }

  return (
    <div className="min-h-screen flex bg-canvas">
      {/* Branding column — left on desktop, hidden on mobile */}
      <aside className="hidden lg:block lg:w-1/2 border-r border-border">
        <BrandingPanel t={t} />
      </aside>

      {/* Forms column */}
      <main className="flex w-full lg:w-1/2 flex-col px-6 py-8 sm:px-10 lg:px-16 relative">
        <div className="flex items-center justify-between lg:hidden">
          <Logo variant="full" size="md" />
        </div>
        <Logo variant="full" size="lg" className="hidden lg:flex mb-8" />

        {/* Role selector always rendered, dims when modal is open */}
        <motion.div
          animate={{ opacity: mode === 'role-select' ? 1 : 0.4 }}
          transition={{ duration: 0.2 }}
          className={mode === 'role-select' ? 'pointer-events-auto' : 'pointer-events-none'}
        >
          <RoleSelector onSelectRole={selectRole} />
        </motion.div>

        {/* Modal appears on top when a role is selected */}
        <AnimatePresence>
          {mode !== 'role-select' && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-40 cursor-pointer"
                style={{ background: 'rgba(0,0,0,0.35)' }}
                onClick={backToRoleSelect}
              />
              {/* Modal */}
              <LoginModal
                mode={mode}
                onBack={backToRoleSelect}
                onSuccess={routeAfterLogin}
              />
            </>
          )}
        </AnimatePresence>

        <footer className="mt-8 text-xs text-ink-muted">
          © {new Date().getFullYear()} Code Nexus Ltd. · PTB Visual Learning
        </footer>
      </main>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Local helpers

function BrandingPanel({ t }) {
  return (
    <div className="relative h-full w-full overflow-hidden flex flex-col">
      <div className="flex-1 min-h-0">
        <AuthIllustration />
      </div>

      <div className="absolute top-12 left-12 right-12 z-10">
        <p className="font-display text-3xl leading-tight tracking-tight text-ink">
          {t('login.tagline')}
        </p>
        <p className="font-display text-3xl leading-tight tracking-tight text-accent">
          {t('login.tagline2')}
        </p>
      </div>
    </div>
  );
}

// ── Role Selector ──────────────────────────────────────────────────────────

function RoleSelector({ onSelectRole }) {
  return (
    <motion.div
      variants={containerStagger}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full max-w-md flex-1 flex flex-col justify-center py-10"
    >
      <motion.header variants={fadeInUp} className="mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
          Sign in
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Select your role to continue
        </p>
      </motion.header>

      <div className="space-y-3 mb-10">
        {/* Academy Student Card */}
        <motion.button
          variants={fadeInUp}
          type="button"
          onClick={() => onSelectRole('student')}
          className="w-full group relative overflow-hidden rounded-2xl border border-border bg-surface p-5 text-left transition-all hover:border-premium/50 hover:shadow-md"
        >
          <div className="flex items-start gap-4">
            <div className="mt-1 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-premium/10 text-premium group-hover:bg-premium/15 transition-colors">
              <KeyRound className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-display text-base font-semibold text-ink">
                Academy Student
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Access with your secret key
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-ink-muted group-hover:text-premium transition-colors shrink-0 mt-1" />
          </div>
        </motion.button>

        {/* Academy Owner Card */}
        <motion.button
          variants={fadeInUp}
          type="button"
          onClick={() => onSelectRole('owner')}
          className="w-full group relative overflow-hidden rounded-2xl border border-border bg-surface p-5 text-left transition-all hover:border-premium/50 hover:shadow-md"
        >
          <div className="flex items-start gap-4">
            <div className="mt-1 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-premium/10 text-premium group-hover:bg-premium/15 transition-colors">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-display text-base font-semibold text-ink">
                Academy Owner
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Access with email & password
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-ink-muted group-hover:text-premium transition-colors shrink-0 mt-1" />
          </div>
        </motion.button>
      </div>

      {/* Footer */}
      <motion.div variants={fadeInUp} className="space-y-3 border-t border-border pt-6">
        <p className="text-xs text-ink-muted text-center">
          Don't have an account?{' '}
          <Link
            to="/signup/student"
            className="font-medium text-ink hover:text-premium transition-colors"
          >
            Sign up as student
          </Link>
        </p>

        <p className="text-xs text-ink-muted text-center">
          Running an academy?{' '}
          <Link
            to="/signup/academy"
            className="font-medium text-ink hover:text-premium transition-colors"
          >
            Register your academy
          </Link>
        </p>
      </motion.div>
    </motion.div>
  );
}

// ── Login Modal ─────────────────────────────────────────────────────────────

function LoginModal({ mode, onBack, onSuccess }) {
  return (
    <motion.div
      key={mode}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.98 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6 pointer-events-auto"
      onClick={(e) => e.target === e.currentTarget && onBack()}
    >
      <motion.div
        className="relative w-full max-w-md rounded-3xl bg-surface shadow-lift border border-border p-8 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with back button */}
        <div className="flex items-center gap-3 mb-6 -mt-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-ink/5 transition-colors"
            aria-label="Back to role selector"
            title="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h2 className="font-display text-lg font-semibold tracking-tight text-ink flex-1">
            {mode === 'secret-key' ? 'Academy Student' : 'Academy Owner'}
          </h2>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-ink/5 transition-colors"
            aria-label="Close"
            title="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form content */}
        <div className="mt-4">
          {mode === 'secret-key' ? (
            <SecretKeyLogin onSuccess={onSuccess} />
          ) : (
            <EmailLogin onSuccess={onSuccess} />
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
