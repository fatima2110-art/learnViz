import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, GraduationCap, ArrowRight } from 'lucide-react';
import { AuthLayout, authItemVariants } from '@/components/auth/AuthLayout';
import { useLanguage } from '@/i18n/LanguageProvider';

// SignupChooser
// ─────────────
// First step of the sign-up flow, reached from the "Sign Up" link on the login
// page. Lets the visitor pick how they'll use VisioLab, then routes to the
// matching signup form. UI + routing only — no account logic lives here.
export default function SignupChooser() {
  const { t } = useLanguage();

  const options = [
    {
      to: '/signup/institute',
      icon: Building2,
      title: t('signupChooser.instituteTitle'),
      subtitle: t('signupChooser.instituteSubtitle'),
    },
    {
      to: '/signup/individual',
      icon: GraduationCap,
      title: t('signupChooser.individualTitle'),
      subtitle: t('signupChooser.individualSubtitle'),
    },
  ];

  return (
    <AuthLayout>
      <motion.header variants={authItemVariants} className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
          {t('signupChooser.title')}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          {t('signupChooser.subtitle')}
        </p>
      </motion.header>

      <div className="space-y-3">
        {options.map(({ to, icon: Icon, title, subtitle }) => (
          <motion.div key={to} variants={authItemVariants}>
            <Link
              to={to}
              className="group flex items-start gap-4 rounded-2xl border border-border bg-surface p-5 shadow-soft transition-all hover:border-accent/40 hover:shadow-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              <span className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent transition-colors group-hover:bg-accent/15">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-base font-semibold tracking-tight text-ink">
                  {title}
                </h2>
                <p className="mt-0.5 text-sm text-ink-muted leading-relaxed">
                  {subtitle}
                </p>
              </div>
              <ArrowRight
                className="mt-2 h-4 w-4 shrink-0 text-ink-muted transition-colors group-hover:text-accent"
                aria-hidden="true"
              />
            </Link>
          </motion.div>
        ))}
      </div>

      <motion.p
        variants={authItemVariants}
        className="mt-8 pt-6 border-t border-border text-center text-sm text-ink-muted"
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
