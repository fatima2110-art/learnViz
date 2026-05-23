import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, KeyRound, Mail } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { Logo } from '@/components/Logo';
import { AuthIllustration } from '@/components/auth/AuthIllustration';
import { SecretKeyLogin } from '@/components/auth/SecretKeyLogin';
import { EmailLogin } from '@/components/auth/EmailLogin';
import { useLanguage } from '@/i18n/LanguageProvider';
import { getPostLoginRedirect } from '@/lib/auth';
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

  const [mobileTab, setMobileTab] = useState('secret');
  const [highlightEmail, setHighlightEmail] = useState(false);
  const emailSectionRef = useRef(null);

  const requestedRedirect = location.state?.from?.pathname || null;

  function routeAfterLogin() {
    const { profile, academy } = useAuthStore.getState();
    toast.success('Welcome back!');
    navigate(
      requestedRedirect ?? getPostLoginRedirect(profile?.role, academy?.status),
      { replace: true },
    );
  }

  function focusEmailForm() {
    setMobileTab('email');
    setHighlightEmail(true);
    setTimeout(() => setHighlightEmail(false), 1600);
    requestAnimationFrame(() => {
      emailSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  return (
    <div className="min-h-screen flex bg-canvas">
      {/* Branding column — left on desktop, hidden on mobile */}
      <aside className="hidden lg:block lg:w-1/2 border-r border-border">
        <BrandingPanel t={t} />
      </aside>

      {/* Forms column */}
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
            <p className="mt-2 text-base text-ink-muted">{t('login.signInToContinue')}</p>
          </motion.header>

          {/* ── Mobile: tabs switch between Secret Key / Email ────────── */}
          <motion.div variants={fadeInUp} className="lg:hidden">
            <MobileTabs active={mobileTab} onChange={setMobileTab} t={t} />

            <div className="mt-6">
              <AnimatePresence mode="wait" initial={false}>
                {mobileTab === 'secret' ? (
                  <motion.section
                    key="secret"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <SectionHeading icon={KeyRound} title={t('login.academyStudent')} />
                    <SecretKeyLogin onSuccess={routeAfterLogin} />
                  </motion.section>
                ) : (
                  <motion.section
                    key="email"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <SectionHeading icon={Mail} title={t('login.individualOrOwner')} />
                    <EmailLogin
                      ref={emailSectionRef}
                      highlighted={highlightEmail}
                      onSuccess={routeAfterLogin}
                    />
                  </motion.section>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* ── Desktop: both sections stacked, divider between ───────── */}
          <div className="hidden lg:block">
            <motion.section variants={fadeInUp}>
              <SectionHeading icon={KeyRound} title={t('login.academyStudent')} />
              <SecretKeyLogin onSuccess={routeAfterLogin} />
            </motion.section>

            <motion.div
              variants={fadeInUp}
              className="my-8 flex items-center gap-4 text-xs uppercase tracking-[0.18em] text-ink-muted"
            >
              <span className="h-px flex-1 bg-border" />
              <span>{t('login.or')}</span>
              <span className="h-px flex-1 bg-border" />
            </motion.div>

            <motion.section variants={fadeInUp}>
              <SectionHeading icon={Mail} title={t('login.individualOrOwner')} />
              <EmailLogin
                ref={emailSectionRef}
                highlighted={highlightEmail}
                onSuccess={routeAfterLogin}
              />
            </motion.section>
          </div>

          {/* ── Footer: register links + admin login affordance ──────── */}
          <motion.div variants={fadeInUp} className="mt-10 space-y-3">
            <p className="text-sm text-ink-muted">
              {t('login.newHere')}{' '}
              <Link
                to="/register"
                className="inline-flex items-center gap-1 font-medium text-ink hover:text-accent transition-colors"
              >
                {t('login.createAccount')} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </p>

            <p className="text-sm text-ink-muted">
              {t('login.runAcademy')}{' '}
              <Link
                to="/signup/academy"
                className="inline-flex items-center gap-1 font-medium text-ink hover:text-accent transition-colors"
              >
                {t('login.registerAcademy')} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </p>

            <button
              type="button"
              onClick={focusEmailForm}
              className="text-xs text-ink-muted hover:text-accent transition-colors underline-offset-2 hover:underline"
            >
              {t('login.adminLogin')}
            </button>
          </motion.div>
        </motion.div>

        <footer className="mt-8 text-xs text-ink-muted">
          © {new Date().getFullYear()} Code Nexus Ltd. · PTB Visual Learning
        </footer>
      </main>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Local helpers

function SectionHeading({ icon: Icon, title }) {
  return (
    <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold tracking-tight text-ink">
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-accent/10 text-accent">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      {title}
    </h2>
  );
}

function MobileTabs({ active, onChange, t }) {
  const tabs = [
    { id: 'secret', label: t('login.tabSecretKey'), icon: KeyRound },
    { id: 'email', label: t('login.tabEmail'), icon: Mail },
  ];

  return (
    <div role="tablist" className="relative grid grid-cols-2 rounded-2xl bg-canvas border border-border p-1">
      {tabs.map((tab) => {
        const selected = tab.id === active;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative z-10 flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-200',
              selected ? 'text-ink' : 'text-ink-muted hover:text-ink',
            )}
          >
            {selected && (
              <motion.span
                layoutId="login-mobile-tab"
                className="absolute inset-0 -z-10 rounded-xl bg-surface shadow-soft"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              />
            )}
            <Icon className="h-4 w-4" aria-hidden="true" />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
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
