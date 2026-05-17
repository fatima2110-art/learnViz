import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/Logo';
import { useLanguage } from '@/i18n/LanguageProvider';

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-canvas">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo />
      </header>

      <main className="mx-auto flex max-w-3xl flex-col items-center px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-8 inline-flex h-28 w-28 items-center justify-center rounded-3xl bg-surface shadow-lift ring-1 ring-border"
        >
          <Compass className="h-12 w-12 text-accent-warm" strokeWidth={1.4} />
          <span
            aria-hidden="true"
            className="absolute -inset-3 rounded-3xl bg-accent-warm/10 blur-xl -z-10"
          />
        </motion.div>

        <p className="text-sm uppercase tracking-[0.18em] text-ink-muted">{t('notFound.label')}</p>
        <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight text-ink">
          {t('notFound.heading')}
        </h1>
        <p className="mt-4 max-w-md text-lg text-ink-muted">
          {t('notFound.body')}
        </p>

        <div className="mt-10 flex items-center gap-3">
          <Link to="/">
            <Button variant="primary" size="lg">
              <ArrowLeft className="h-4 w-4" /> {t('notFound.backHome')}
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="secondary" size="lg">{t('notFound.goDashboard')}</Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
