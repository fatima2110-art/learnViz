import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, GraduationCap } from 'lucide-react';
import { AuthLayout, authItemVariants } from '@/components/auth/AuthLayout';
import InstituteSignup from '@/pages/auth/InstituteSignup';
import IndividualSignup from '@/pages/auth/IndividualSignup';
import { useLanguage } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/cn';

// SignupChooser
// ─────────────
// First step of the sign-up flow. Mirrors the Login page's pattern: ONE container
// with two toggle tabs at the top (Institute / Individual) and the matching form
// rendered immediately below — no extra click to reveal it. The forms themselves
// (InstituteSignup / IndividualSignup) are reused as-is via an `embedded` prop
// that only drops their standalone chrome (AuthLayout, page header, footer link);
// all signup logic stays in those components untouched.
// Label-based variants so "hidden"/"visible"/"exit" propagate to the embedded
// forms' authItemVariants fields (which have no own initial/animate). Without
// label propagation the fields stay at opacity:0 and the form looks empty.
const switchVariants = {
  hidden:  { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.04 } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.15 } },
};

export default function SignupChooser() {
  const { t } = useLanguage();
  const [type, setType] = useState('institute'); // 'institute' | 'individual' — UI only

  return (
    <AuthLayout wide>
      <motion.header variants={authItemVariants} className="mb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
          {t('signupChooser.title')}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {t('signupChooser.subtitle')}
        </p>
      </motion.header>

      {/* Type segmented control — same look as the login method tabs */}
      <motion.div
        variants={authItemVariants}
        role="tablist"
        aria-label={t('signupChooser.subtitle')}
        className="mb-5 grid grid-cols-2 gap-1 rounded-2xl border border-border bg-canvas p-1"
      >
        <TypeTab
          icon={Building2}
          label={t('signupChooser.instituteTitle')}
          active={type === 'institute'}
          onClick={() => setType('institute')}
        />
        <TypeTab
          icon={GraduationCap}
          label={t('signupChooser.individualTitle')}
          active={type === 'individual'}
          onClick={() => setType('individual')}
        />
      </motion.div>

      {/* The selected form, visible immediately */}
      <div>
        <AnimatePresence mode="wait">
          <motion.div
            key={type}
            variants={switchVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {type === 'institute' ? <InstituteSignup embedded /> : <IndividualSignup embedded />}
          </motion.div>
        </AnimatePresence>
      </div>

      <motion.p
        variants={authItemVariants}
        className="mt-6 pt-5 border-t border-border text-center text-sm text-ink-muted"
      >
        {t('signupChooser.haveAccount')}{' '}
        <Link
          to="/login"
          className="font-medium text-accent hover:underline underline-offset-2"
        >
          {t('signupChooser.signIn')}
        </Link>
      </motion.p>
    </AuthLayout>
  );
}

// ── Type tab ──────────────────────────────────────────────────────────────────
// Visual match to UnifiedLogin's MethodTab (own layoutId so the pills animate
// independently of the login page).
function TypeTab({ icon: Icon, label, active, onClick }) {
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
          layoutId="signup-type-pill"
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
