import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { FieldError } from '@/components/ui/FieldError';
import { AuthLayout, authItemVariants } from '@/components/auth/AuthLayout';
import { cn } from '@/lib/cn';
import { useLanguage } from '@/i18n/LanguageProvider';

const CLASS_LEVELS = [9, 10, 11, 12];

const STRENGTH_KEYS = [
  'register.strength.tooShort',
  'register.strength.weak',
  'register.strength.okay',
  'register.strength.strong',
  'register.strength.veryStrong',
];

const STRENGTH_TONE = [
  'bg-ink/10 text-ink-muted',
  'bg-accent-warm/15 text-accent-warm',
  'bg-accent-warm/15 text-accent-warm',
  'bg-premium/15 text-premium',
  'bg-premium/15 text-premium',
];

function scorePassword(pw) {
  if (!pw) return 0;
  if (pw.length < 8) return 0;
  let s = 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s += 1;
  if (/\d/.test(pw)) s += 1;
  if (/[^a-zA-Z0-9]/.test(pw) || pw.length >= 12) s += 1;
  return Math.min(s, 4);
}

function StrengthMeter({ password }) {
  const { t } = useLanguage();
  const score = useMemo(() => scorePassword(password), [password]);
  const label = t(STRENGTH_KEYS[score]);
  return (
    <div className="mt-2">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors duration-200 ease-out',
              i < score
                ? score <= 1
                  ? 'bg-accent-warm'
                  : score <= 2
                    ? 'bg-accent-warm/80'
                    : 'bg-premium'
                : 'bg-ink/10',
            )}
          />
        ))}
      </div>
      {password ? (
        <p className={cn('mt-1.5 inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium', STRENGTH_TONE[score])}>
          {label}
        </p>
      ) : (
        <p className="mt-1.5 text-xs text-ink-muted">
          {t('register.passwordTip')}
        </p>
      )}
    </div>
  );
}

export default function Register() {
  const navigate = useNavigate();
  const signUp = useAuthStore((s) => s.signUp);
  const { t } = useLanguage();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [classLevel, setClassLevel] = useState(9);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const e = {};
    if (!fullName.trim()) e.fullName = 'Please enter your full name.';
    if (!email.trim()) e.email = 'Email is required.';
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) e.email = 'That doesn’t look like a valid email.';
    if (!password) e.password = 'Choose a password.';
    else if (password.length < 8) e.password = 'Use at least 8 characters.';
    if (!CLASS_LEVELS.includes(classLevel)) e.classLevel = 'Pick your class.';
    if (!agreedToTerms) e.terms = 'Please agree to the terms to continue.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const { error, needsEmailConfirmation } = await signUp(
      email.trim(),
      password,
      fullName.trim(),
      classLevel,
    );
    setSubmitting(false);

    if (error) {
      setErrors({ form: error.message || 'Could not create your account.' });
      return;
    }

    if (needsEmailConfirmation) {
      toast.success('Check your email to confirm your account.', { duration: 6000 });
      return;
    }

    toast.success(`Welcome, ${fullName.split(' ')[0]}!`);
    navigate('/dashboard', { replace: true });
  }

  return (
    <AuthLayout>
      <motion.header variants={authItemVariants} className="mb-8">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-ink">
          {t('register.title')}
        </h1>
        <p className="mt-2 text-base text-ink-muted">
          {t('register.subtitle')}
        </p>
      </motion.header>

      <motion.form variants={authItemVariants} onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="full_name" className="mb-1.5 block text-sm font-medium text-ink">
            {t('register.fullName')}
          </label>
          <Input
            id="full_name"
            type="text"
            autoComplete="name"
            placeholder={t('register.fullNamePlaceholder')}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            disabled={submitting}
            error={!!errors.fullName}
          />
          <FieldError message={errors.fullName} />
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink">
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
            error={!!errors.email}
          />
          <FieldError message={errors.email} />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink">
            {t('login.password')}
          </label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder={t('register.passwordPlaceholder')}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            error={!!errors.password}
          />
          <FieldError message={errors.password} />
          <StrengthMeter password={password} />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-ink">{t('register.yourClass')}</p>
          <div role="radiogroup" aria-label={t('register.yourClass')} className="grid grid-cols-4 gap-2">
            {CLASS_LEVELS.map((level) => {
              const selected = classLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setClassLevel(level)}
                  disabled={submitting}
                  className={cn(
                    'group relative h-12 rounded-2xl border font-display text-base font-semibold tracking-tight transition-all duration-200 ease-out',
                    'focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-canvas',
                    selected
                      ? 'border-accent bg-accent text-white shadow-soft'
                      : 'border-border bg-surface text-ink-muted hover:border-ink/20 hover:text-ink hover:shadow-soft',
                  )}
                >
                  <span className="block">{level}</span>
                  <span
                    className={cn(
                      'absolute inset-x-0 -bottom-5 text-[10px] uppercase tracking-[0.18em] transition-opacity',
                      selected ? 'opacity-100 text-ink-muted' : 'opacity-0',
                    )}
                  >
                    {t('register.classLabel')}
                  </span>
                </button>
              );
            })}
          </div>
          <FieldError message={errors.classLevel} className="mt-3" />
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => setAgreedToTerms((v) => !v)}
            disabled={submitting}
            className="group flex items-start gap-3 text-left"
            aria-pressed={agreedToTerms}
          >
            <span
              className={cn(
                'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-200 ease-out',
                agreedToTerms
                  ? 'border-ink bg-ink text-white'
                  : 'border-border bg-surface group-hover:border-ink/30',
              )}
            >
              {agreedToTerms ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : null}
            </span>
            <span className="text-sm text-ink-muted">
              {t('register.agreePrefix')}{' '}
              <Link to="/terms" className="text-ink hover:text-accent underline underline-offset-2">
                {t('register.terms')}
              </Link>{' '}
              {t('register.and')}{' '}
              <Link to="/privacy" className="text-ink hover:text-accent underline underline-offset-2">
                {t('register.privacy')}
              </Link>
              .
            </span>
          </button>
          <FieldError message={errors.terms} />
        </div>

        <FieldError message={errors.form} />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={submitting}
        >
          {submitting ? <Spinner size="sm" className="border-white/30 border-t-white" /> : t('register.createBtn')}
        </Button>
      </motion.form>

      <motion.p variants={authItemVariants} className="mt-8 text-sm text-ink-muted">
        {t('register.alreadyAccount')}{' '}
        <Link
          to="/login"
          className="inline-flex items-center gap-1 font-medium text-ink hover:text-accent transition-colors"
        >
          {t('login.signIn')} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </motion.p>
    </AuthLayout>
  );
}
