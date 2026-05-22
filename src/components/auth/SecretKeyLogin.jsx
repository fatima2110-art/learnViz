import { useState } from 'react';
import { motion } from 'framer-motion';
import { KeyRound, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { FieldError } from '@/components/ui/FieldError';
import { cn } from '@/lib/cn';
import { loginWithSecretKey } from '@/lib/auth';
import { useLanguage } from '@/i18n/LanguageProvider';

const KEY_LENGTH = 16;

function formatKey(raw) {
  return raw.match(/.{1,4}/g)?.join('-') ?? '';
}

function cleanKey(input) {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, KEY_LENGTH);
}

export function SecretKeyLogin({ onSuccess, className }) {
  const { t } = useLanguage();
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
    const { error: keyError } = await loginWithSecretKey(raw);
    setSubmitting(false);

    if (keyError) {
      setError(keyError.message ?? 'Sign in failed. Please try again.');
      return;
    }

    onSuccess?.();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={cn('space-y-4', className)}>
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
            onChange={(e) => setRaw(cleanKey(e.target.value))}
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

export default SecretKeyLogin;
