import { forwardRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { FieldError } from '@/components/ui/FieldError';
import { cn } from '@/lib/cn';
import { useLanguage } from '@/i18n/LanguageProvider';

export const EmailLogin = forwardRef(function EmailLogin(
  { onSuccess, highlighted = false, className },
  ref,
) {
  const { t } = useLanguage();
  const signIn = useAuthStore((s) => s.signIn);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!highlighted) return;
    const id = document.getElementById('email');
    id?.focus({ preventScroll: true });
  }, [highlighted]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    const { error: signInError } = await signIn(email.trim(), password);
    setSubmitting(false);

    if (signInError) {
      setError(signInError.message || 'Sign in failed. Please try again.');
      return;
    }

    onSuccess?.();
  }

  return (
    <motion.div
      ref={ref}
      animate={{
        boxShadow: highlighted
          ? '0 0 0 4px rgba(59, 91, 219, 0.22), 0 8px 24px rgba(0,0,0,0.06)'
          : '0 0 0 0px rgba(59, 91, 219, 0), 0 0 0 0 rgba(0,0,0,0)',
      }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn('rounded-3xl', className)}
    >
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
            onChange={(e) => setEmail(e.target.value)}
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
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            error={!!error}
          />
          <FieldError message={error} />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={submitting}
        >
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
    </motion.div>
  );
});

export default EmailLogin;
