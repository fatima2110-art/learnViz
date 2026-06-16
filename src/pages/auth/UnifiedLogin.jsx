import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Mail, KeyRound, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { Logo } from '@/components/Logo';
import { AuthIllustration } from '@/components/auth/AuthIllustration';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { FieldError } from '@/components/ui/FieldError';
import { useLanguage } from '@/i18n/LanguageProvider';
import { getPostLoginRedirect, isPathAllowedForRole, loginWithSecretKey } from '@/lib/auth';
import { cn } from '@/lib/cn';

const fadeInUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

const containerStagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

const KEY_LENGTH = 16;
const formatKey = (raw) => raw.match(/.{1,4}/g)?.join('-') ?? '';
const cleanKey = (input) => input.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, KEY_LENGTH);

// A single login surface with two methods (email / secret key) on one page.
// Replaces the role-selector LoginPage. All routing decisions funnel through
// routeAfterLogin so both methods land users in the same role-aware place.
export default function UnifiedLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const [method, setMethod] = useState('email'); // 'email' | 'secret-key'

  const requestedRedirect = location.state?.from?.pathname || null;

  // Read role + status straight from the freshly-hydrated auth store (signIn /
  // loginWithSecretKey both call refreshSession before resolving) and route.
  // Reuses getPostLoginRedirect — the single source of truth for role homes —
  // adding only the payment/rejection gate the unified flow introduces.
  function routeAfterLogin() {
    const { profile, academy } = useAuthStore.getState();
    const status = profile?.status ?? 'active';

    if (status === 'pending_payment' || status === 'rejected') {
      navigate('/approval-status', { replace: true });
      return;
    }

    const roleHome = getPostLoginRedirect(profile, academy);
    const target =
      requestedRedirect && isPathAllowedForRole(profile?.role, requestedRedirect)
        ? requestedRedirect
        : roleHome;

    toast.success('Welcome back!');
    navigate(target, { replace: true });
  }

  return (
    <div className="min-h-screen flex bg-canvas">
      {/* Branding column — left on desktop, hidden on mobile */}
      <aside className="hidden lg:block lg:w-1/2 border-r border-border">
        <BrandingPanel t={t} />
      </aside>

      {/* Form column */}
      <main className="flex w-full lg:w-1/2 flex-col px-6 py-8 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between lg:hidden">
          <Logo variant="full" size="md" />
        </div>
        <Logo variant="full" size="lg" className="hidden lg:flex mb-8" />

        <motion.div
          variants={containerStagger}
          initial="hidden"
          animate="visible"
          className="mx-auto w-full max-w-md flex-1 flex flex-col justify-center py-10"
        >
          <motion.header variants={fadeInUp} className="mb-8">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
              {t('login.welcomeBack')}
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              {t('login.signInToContinue')}
            </p>
          </motion.header>

          {/* Method segmented control */}
          <motion.div
            variants={fadeInUp}
            role="tablist"
            aria-label="Login method"
            className="mb-6 grid grid-cols-2 gap-1 rounded-2xl border border-border bg-canvas p-1"
          >
            <MethodTab
              icon={Mail}
              label={t('login.emailMethod')}
              active={method === 'email'}
              onClick={() => setMethod('email')}
            />
            <MethodTab
              icon={KeyRound}
              label={t('login.secretMethod')}
              active={method === 'secret-key'}
              onClick={() => setMethod('secret-key')}
            />
          </motion.div>

          <motion.div variants={fadeInUp}>
            <AnimatePresence mode="wait">
              <motion.div
                key={method}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {method === 'email' ? (
                  <EmailForm t={t} onSuccess={routeAfterLogin} />
                ) : (
                  <SecretKeyForm t={t} onSuccess={routeAfterLogin} />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Sign up */}
          <motion.div variants={fadeInUp} className="mt-8 pt-6 border-t border-border">
            <p className="text-sm text-ink-muted text-center">
              {t('login.noAccount')}{' '}
              <Link
                to="/signup"
                className="font-medium text-accent hover:underline underline-offset-2"
              >
                {t('login.signUpStudent')}
              </Link>
            </p>
          </motion.div>
        </motion.div>

        <footer className="mt-8 text-xs text-ink-muted text-center">
          © {new Date().getFullYear()} Code Nexus Ltd. · PTB Visual Learning
        </footer>
      </main>
    </div>
  );
}

// ── Method tab ────────────────────────────────────────────────────────────────

function MethodTab({ icon: Icon, label, active, onClick }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        'relative flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
        active ? 'text-ink' : 'text-ink-muted hover:text-ink',
      )}
    >
      {active && (
        <motion.span
          layoutId="login-method-pill"
          className="absolute inset-0 rounded-xl bg-surface shadow-soft border border-border"
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">
        <Icon className="h-4 w-4" aria-hidden="true" />
        {label}
      </span>
    </button>
  );
}

// ── Email form ────────────────────────────────────────────────────────────────

function EmailForm({ t, onSuccess }) {
  const signIn = useAuthStore((s) => s.signIn);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError(t('login.invalidCredentials'));
      return;
    }

    setSubmitting(true);
    try {
      const { error: signInError } = await signIn(email.trim(), password);
      if (signInError) {
        setError(friendlyAuthError(signInError, t));
        return;
      }
      onSuccess?.();
    } catch {
      setError(t('login.networkError'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
          <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
          {t('login.email')}
        </label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder={t('login.emailPlaceholder')}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          disabled={submitting}
          error={!!error}
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="password" className="block text-sm font-medium text-ink">
            {t('login.password')}
          </label>
          <Link
            to="/forgot-password"
            className="text-sm text-accent hover:underline underline-offset-2"
          >
            {t('login.forgot')}
          </Link>
        </div>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder={t('login.passwordPlaceholder')}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (error) setError(null);
          }}
          disabled={submitting}
          error={!!error}
        />
        <FieldError message={error} />
      </div>

      <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
        {submitting ? (
          <Spinner size="sm" className="border-white/30 border-t-white" />
        ) : (
          <>
            {t('login.signIn')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </Button>
    </form>
  );
}

// ── Secret key form ───────────────────────────────────────────────────────────

function SecretKeyForm({ t, onSuccess }) {
  const [raw, setRaw] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const formatted = formatKey(raw);
  const complete = raw.length === KEY_LENGTH;

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (!complete) {
      setError(t('login.invalidKey'));
      return;
    }

    setSubmitting(true);
    try {
      const { error: keyError } = await loginWithSecretKey(raw);
      if (keyError) {
        setError(keyError.message ?? t('login.genericError'));
        return;
      }
      onSuccess?.();
    } catch {
      setError(t('login.networkError'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="secret-key" className="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
          <KeyRound className="h-4 w-4 text-accent" aria-hidden="true" />
          {t('login.secretKeyLabel')}
        </label>

        <div className="relative">
          <input
            id="secret-key"
            type="text"
            inputMode="text"
            autoComplete="one-time-code"
            spellCheck={false}
            placeholder="XXXX-XXXX-XXXX-XXXX"
            value={formatted}
            onChange={(e) => {
              setRaw(cleanKey(e.target.value));
              if (error) setError(null);
            }}
            disabled={submitting}
            aria-invalid={!!error || undefined}
            className={cn(
              'block w-full rounded-2xl bg-surface border h-12 px-4 font-mono text-base tracking-[0.18em] text-ink placeholder:text-ink-muted placeholder:tracking-[0.18em] shadow-soft',
              'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-canvas transition-colors duration-200',
              error
                ? 'border-accent-warm focus:border-accent-warm focus:ring-accent-warm'
                : 'border-border focus:border-accent focus:ring-accent',
            )}
          />

          <motion.span
            initial={false}
            animate={{ opacity: complete ? 1 : 0.4 }}
            className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-xs font-mono text-ink-muted"
            aria-hidden="true"
          >
            {raw.length}/{KEY_LENGTH}
          </motion.span>
        </div>

        <FieldError message={error} />

        <p className="mt-2 text-xs text-ink-muted">{t('login.academyStudentHelp')}</p>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={submitting || !complete}
      >
        {submitting ? (
          <Spinner size="sm" className="border-white/30 border-t-white" />
        ) : (
          <>
            {t('login.secretKeySubmit')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </Button>
    </form>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

// Turn a Supabase auth error into a friendly, localised message. Offline /
// fetch failures become a network message; bad-credential codes become the
// invalid-credentials message; everything else falls back to generic.
function friendlyAuthError(error, t) {
  const msg = (error?.message || '').toLowerCase();
  if (!navigator.onLine || msg.includes('fetch') || msg.includes('network')) {
    return t('login.networkError');
  }
  if (msg.includes('invalid login') || msg.includes('credentials')) {
    return t('login.invalidCredentials');
  }
  return error?.message || t('login.genericError');
}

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
