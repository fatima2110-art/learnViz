import { Fragment, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User, Mail, Lock, Phone, MapPin, GraduationCap, Receipt,
  Eye, EyeOff, ArrowRight, ImageUp, X,
} from 'lucide-react';
import { z } from 'zod';
import { signUpIndividual } from '@/lib/auth';
import { AuthLayout, authItemVariants } from '@/components/auth/AuthLayout';
import { useMascotMode } from '@/components/auth/mascotMode';
import { useLanguage } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/cn';

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

const INITIAL = {
  fullName: '',
  fatherName: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
  grade: '',
  city: '',
  terms: false,
};

// Validation messages are localised, so the schema is built per-render from t().
function buildSchema(t) {
  return z
    .object({
      fullName:        z.string().min(2, t('individualSignup.errFullName')),
      email:           z.string().email(t('individualSignup.errEmail')),
      password:        z.string().min(8, t('individualSignup.errPassword')),
      confirmPassword: z.string(),
      phone:           z.string().optional(),
      grade:           z.coerce.number().int().min(9, t('individualSignup.errGrade')).max(12, t('individualSignup.errGrade')),
      city:            z.string().min(2, t('individualSignup.errCity')),
      terms: z.literal(true, {
        errorMap: () => ({ message: t('instituteSignup.errTerms') }),
      }),
    })
    .refine((d) => d.password === d.confirmPassword, {
      message: t('individualSignup.errConfirm'),
      path: ['confirmPassword'],
    });
}

export default function IndividualSignup({ embedded = false }) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [fields, setFields] = useState(INITIAL);
  const [paymentFile, setPaymentFile] = useState(null);
  const [paymentPreview, setPaymentPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  function set(name, value) {
    setFields((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (submitError) setSubmitError('');
  }

  function onPickFile(file) {
    if (errors.paymentFile) setErrors((prev) => ({ ...prev, paymentFile: undefined }));
    if (submitError) setSubmitError('');

    if (!file) {
      setPaymentFile(null);
      setPaymentPreview(null);
      return;
    }
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setErrors((prev) => ({ ...prev, paymentFile: t('instituteSignup.errPaymentType') }));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrors((prev) => ({ ...prev, paymentFile: t('instituteSignup.errPaymentSize') }));
      return;
    }
    setPaymentFile(file);
    setPaymentPreview(URL.createObjectURL(file));
  }

  function clearFile() {
    if (paymentPreview) URL.revokeObjectURL(paymentPreview);
    setPaymentFile(null);
    setPaymentPreview(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const parsed = buildSchema(t).safeParse({ ...fields, terms: fields.terms || undefined });
    const fieldErrors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
      }
    }
    if (!paymentFile) {
      fieldErrors.paymentFile = t('instituteSignup.errPayment');
    }
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    setSubmitError('');

    const { error, needsEmailConfirmation } = await signUpIndividual({
      fullName: fields.fullName,
      fatherName: fields.fatherName,
      email:    fields.email,
      password: fields.password,
      phone:    fields.phone,
      grade:    parsed.data.grade,
      city:     fields.city,
      paymentFile,
    });

    setLoading(false);

    if (error) {
      setSubmitError(error.message || t('individualSignup.genericError'));
      return;
    }

    if (needsEmailConfirmation) {
      setSubmitError(t('individualSignup.confirmEmailNotice'));
      return;
    }

    // Pending payment → the unified approval screen.
    navigate('/approval-status', { replace: true });
  }

  const Wrapper = embedded ? Fragment : AuthLayout;
  const wrapperProps = embedded ? {} : { wide: true };
  return (
    <Wrapper {...wrapperProps}>
      {!embedded && (
        <motion.h1
          variants={authItemVariants}
          className="font-display text-3xl font-semibold tracking-tight text-ink"
        >
          {t('individualSignup.title')}
        </motion.h1>
      )}
      {!embedded && (
        <motion.p variants={authItemVariants} className="mt-2 mb-8 text-sm text-ink-muted">
          {t('individualSignup.subtitle')}
        </motion.p>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        <motion.div variants={authItemVariants}>
          <Field
            id="fullName"
            label={t('individualSignup.fullName')}
            placeholder={t('individualSignup.fullNamePlaceholder')}
            value={fields.fullName}
            onChange={(v) => set('fullName', v)}
            error={errors.fullName}
            icon={User}
            autoComplete="name"
          />
        </motion.div>

        <motion.div variants={authItemVariants}>
          <Field
            id="fatherName"
            label="Father's Name"
            placeholder="Bilal Ahmad"
            value={fields.fatherName}
            onChange={(v) => set('fatherName', v)}
            icon={User}
            autoComplete="off"
            required
          />
        </motion.div>

        <motion.div variants={authItemVariants}>
          <Field
            id="email"
            label={t('individualSignup.email')}
            type="email"
            placeholder={t('individualSignup.emailPlaceholder')}
            value={fields.email}
            onChange={(v) => set('email', v)}
            error={errors.email}
            icon={Mail}
            autoComplete="email"
          />
        </motion.div>

        <motion.div variants={authItemVariants}>
          <Field
            id="phone"
            label={<>{t('individualSignup.phone')} <span className="font-normal text-ink-muted">{t('individualSignup.optional')}</span></>}
            type="tel"
            placeholder={t('individualSignup.phonePlaceholder')}
            value={fields.phone}
            onChange={(v) => set('phone', v)}
            error={errors.phone}
            icon={Phone}
            autoComplete="tel"
          />
        </motion.div>

        <motion.div variants={authItemVariants}>
          <GradeSelect
            t={t}
            value={fields.grade}
            onChange={(v) => set('grade', v)}
            error={errors.grade}
          />
        </motion.div>
        <motion.div variants={authItemVariants}>
          <Field
            id="city"
            label={t('individualSignup.city')}
            placeholder={t('individualSignup.cityPlaceholder')}
            value={fields.city}
            onChange={(v) => set('city', v)}
            error={errors.city}
            icon={MapPin}
          />
        </motion.div>

        {/* Password pair sits 2-across so neither dangles with empty space */}
        <div className="col-span-full grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <motion.div variants={authItemVariants}>
            <PasswordField
              id="password"
              label={t('individualSignup.password')}
              placeholder={t('individualSignup.passwordPlaceholder')}
              value={fields.password}
              onChange={(v) => set('password', v)}
              error={errors.password}
              show={showPwd}
              onToggle={() => setShowPwd((s) => !s)}
            />
          </motion.div>
          <motion.div variants={authItemVariants}>
            <PasswordField
              id="confirmPassword"
              label={t('individualSignup.confirmPassword')}
              placeholder={t('individualSignup.confirmPlaceholder')}
              value={fields.confirmPassword}
              onChange={(v) => set('confirmPassword', v)}
              error={errors.confirmPassword}
              show={showConfirm}
              onToggle={() => setShowConfirm((s) => !s)}
            />
          </motion.div>
        </div>

        {/* ── Payment proof ── */}
        <motion.div variants={authItemVariants} className="col-span-full pt-1">
          <SectionLabel icon={Receipt} label={t('individualSignup.sectionPayment')} />
          <div className="mt-3">
            <PaymentUpload
              t={t}
              file={paymentFile}
              preview={paymentPreview}
              error={errors.paymentFile}
              onPick={onPickFile}
              onClear={clearFile}
            />
          </div>
        </motion.div>

        {/* ── Terms ── */}
        <motion.div variants={authItemVariants} className="col-span-full flex items-start gap-3 pt-1">
          <input
            id="terms"
            type="checkbox"
            checked={fields.terms}
            onChange={(e) => set('terms', e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-border accent-accent"
          />
          <label htmlFor="terms" className="text-sm text-ink-muted leading-snug">
            {t('instituteSignup.termsPrefix')}{' '}
            <Link to="/terms" className="text-ink underline underline-offset-2 hover:text-accent">
              {t('instituteSignup.termsService')}
            </Link>{' '}
            {t('instituteSignup.termsAnd')}{' '}
            <Link to="/privacy" className="text-ink underline underline-offset-2 hover:text-accent">
              {t('instituteSignup.termsPrivacy')}
            </Link>
          </label>
        </motion.div>
        {errors.terms && <p className="col-span-full -mt-2 text-xs text-accent-warm">{errors.terms}</p>}

        {submitError && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="col-span-full rounded-xl border border-accent-warm/30 bg-accent-warm/8 px-4 py-2.5 text-sm text-accent-warm"
          >
            {submitError}
          </motion.p>
        )}

        <motion.button
          variants={authItemVariants}
          type="submit"
          disabled={loading}
          className={cn(
            'col-span-full w-full flex items-center justify-center gap-2 rounded-xl px-5 py-3',
            'bg-accent font-display text-sm font-semibold text-white tracking-tight',
            'shadow-soft hover:shadow-lift transition-all duration-200',
            'disabled:opacity-60 disabled:cursor-not-allowed',
          )}
        >
          {loading ? (
            <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
          ) : (
            <>
              {t('individualSignup.submit')} <ArrowRight className="h-4 w-4" />
            </>
          )}
        </motion.button>

        {!embedded && (
          <motion.p variants={authItemVariants} className="col-span-full text-center text-sm text-ink-muted">
            {t('individualSignup.haveAccount')}{' '}
            <Link to="/login" className="font-medium text-ink hover:text-accent transition-colors">
              {t('individualSignup.signIn')}
            </Link>
          </motion.p>
        )}
      </form>
    </Wrapper>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionLabel({ icon: Icon, label }) {
  return (
    <div className="flex items-center gap-2 text-sm font-semibold text-ink">
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-accent/10 text-accent">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      {label}
    </div>
  );
}

function Field({
  id, label, type = 'text', placeholder, value, onChange, error, autoComplete, icon: Icon, required = false,
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink mb-1.5">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
        )}
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          required={required}
          className={cn(
            'w-full rounded-xl border bg-surface text-sm text-ink placeholder:text-ink-muted/60',
            'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors',
            'py-2.5',
            Icon ? 'pl-9 pr-3.5' : 'px-3.5',
            error ? 'border-accent-warm' : 'border-border',
          )}
        />
      </div>
      {error && <p className="mt-1 text-xs text-accent-warm">{error}</p>}
    </div>
  );
}

function PasswordField({ id, label, placeholder, value, onChange, error, show, onToggle }) {
  const setMascotMode = useMascotMode();
  const [focused, setFocused] = useState(false);

  // Mascot covers its eyes while a password field is focused & hidden, peeks
  // when revealed, and relaxes on blur. No-op when there is no mascot provider.
  useEffect(() => {
    setMascotMode(focused ? (show ? 'peek' : 'cover') : 'idle');
  }, [focused, show, setMascotMode]);
  useEffect(() => () => setMascotMode('idle'), [setMascotMode]);

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink mb-1.5">
        {label}
      </label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
        <input
          id={id}
          type={show ? 'text' : 'password'}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoComplete="new-password"
          className={cn(
            'w-full rounded-xl border bg-surface text-sm text-ink placeholder:text-ink-muted/60',
            'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors',
            'py-2.5 pl-9 pr-9',
            error ? 'border-accent-warm' : 'border-border',
          )}
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition-colors"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-accent-warm">{error}</p>}
    </div>
  );
}

function GradeSelect({ t, value, onChange, error }) {
  return (
    <div>
      <label htmlFor="grade" className="block text-sm font-medium text-ink mb-1.5">
        {t('individualSignup.grade')}
      </label>
      <div className="relative">
        <GraduationCap className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
        <select
          id="grade"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            'w-full rounded-xl border bg-surface text-sm text-ink appearance-none cursor-pointer',
            'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors',
            'py-2.5 pl-9 pr-9',
            error ? 'border-accent-warm' : 'border-border',
            !value && 'text-ink-muted/60',
          )}
        >
          <option value="" disabled>{t('individualSignup.gradePlaceholder')}</option>
          <option value="9">{t('individualSignup.class9')}</option>
          <option value="10">{t('individualSignup.class10')}</option>
          <option value="11">{t('individualSignup.class11')}</option>
          <option value="12">{t('individualSignup.class12')}</option>
        </select>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-muted"
          viewBox="0 0 12 12" fill="none"
        >
          <path d="M3 4.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {error && <p className="mt-1 text-xs text-accent-warm">{error}</p>}
    </div>
  );
}

function PaymentUpload({ t, file, preview, error, onPick, onClear }) {
  return (
    <div>
      <label htmlFor="paymentFile" className="block text-sm font-medium text-ink mb-1.5">
        {t('instituteSignup.paymentLabel')}
      </label>

      {preview ? (
        <div
          className={cn(
            'relative overflow-hidden rounded-xl border bg-surface',
            error ? 'border-accent-warm' : 'border-border',
          )}
        >
          <img
            src={preview}
            alt={file?.name || 'Payment screenshot preview'}
            className="max-h-40 w-full object-contain bg-canvas"
          />
          <div className="flex items-center justify-between gap-2 px-3 py-2 border-t border-border">
            <span className="truncate text-xs text-ink-muted">{file?.name}</span>
            <div className="flex items-center gap-2 shrink-0">
              <label
                htmlFor="paymentFile"
                className="cursor-pointer text-xs font-medium text-accent hover:underline"
              >
                {t('instituteSignup.paymentReplace')}
              </label>
              <button
                type="button"
                onClick={onClear}
                aria-label="Remove payment screenshot"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-ink-muted hover:bg-ink/5 hover:text-ink transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <label
          htmlFor="paymentFile"
          className={cn(
            'flex cursor-pointer items-center gap-3 rounded-xl border border-dashed bg-surface px-4 py-3.5 transition-colors',
            'hover:border-accent/50 hover:bg-accent/[0.03]',
            error ? 'border-accent-warm' : 'border-border',
          )}
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
            <ImageUp className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block font-display text-sm font-semibold text-ink">
              {t('instituteSignup.paymentChoose')}
            </span>
            <span className="block text-xs text-ink-muted">{t('instituteSignup.paymentHint')}</span>
          </span>
        </label>
      )}

      <input
        id="paymentFile"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={(e) => onPick(e.target.files?.[0] ?? null)}
      />

      <p className="mt-2 text-xs text-ink-muted">{t('instituteSignup.paymentHelp')}</p>
      {error && <p className="mt-1 text-xs text-accent-warm">{error}</p>}
    </div>
  );
}
