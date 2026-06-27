import { Fragment, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Building2, User, Lock, Phone, Mail, MapPin, Receipt,
  Eye, EyeOff, ArrowRight, ImageUp, X,
} from 'lucide-react';
import { z } from 'zod';
import { signUpInstitute } from '@/lib/auth';
import { AuthLayout, authItemVariants } from '@/components/auth/AuthLayout';
import { useMascotMode } from '@/components/auth/mascotMode';
import { useLanguage } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/cn';

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

const INITIAL = {
  instituteName: '',
  contactEmail: '',
  contactPhone: '',
  city: '',
  description: '',
  ownerFullName: '',
  adminEmail: '',
  password: '',
  confirmPassword: '',
  terms: false,
};

// Validation messages are localised, so the schema is built per-render from t().
function buildSchema(t) {
  return z
    .object({
      instituteName: z.string().min(2, t('instituteSignup.errName')),
      contactEmail:  z.string().email(t('instituteSignup.errContactEmail')),
      contactPhone:  z.string().min(10, t('instituteSignup.errPhone')),
      city:          z.string().min(2, t('instituteSignup.errCity')),
      description:   z.string().max(500, t('instituteSignup.errDescription')).optional(),
      ownerFullName: z.string().min(2, t('instituteSignup.errFullName')),
      adminEmail:    z.string().email(t('instituteSignup.errAdminEmail')),
      password:      z.string().min(8, t('instituteSignup.errPassword')),
      confirmPassword: z.string(),
      terms: z.literal(true, {
        errorMap: () => ({ message: t('instituteSignup.errTerms') }),
      }),
    })
    .refine((d) => d.password === d.confirmPassword, {
      message: t('instituteSignup.errConfirm'),
      path: ['confirmPassword'],
    });
}

export default function InstituteSignup({ embedded = false }) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [fields, setFields] = useState(INITIAL);
  const [paymentFile, setPaymentFile] = useState(null);
  const [paymentPreview, setPaymentPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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

    // Field validation
    const parsed = buildSchema(t).safeParse({ ...fields, terms: fields.terms || undefined });
    const fieldErrors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
      }
    }
    // Payment screenshot is required — validated separately from the zod object.
    if (!paymentFile) {
      fieldErrors.paymentFile = t('instituteSignup.errPayment');
    }
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    setSubmitError('');

    const { error, needsEmailConfirmation } = await signUpInstitute({
      instituteName: fields.instituteName,
      adminEmail:    fields.adminEmail,
      password:      fields.password,
      ownerFullName: fields.ownerFullName,
      contactEmail:  fields.contactEmail,
      contactPhone:  fields.contactPhone,
      city:          fields.city,
      description:   fields.description,
      paymentFile,
    });

    setLoading(false);

    if (error) {
      setSubmitError(error.message || t('instituteSignup.genericError'));
      return;
    }

    if (needsEmailConfirmation) {
      setSubmitError(t('instituteSignup.confirmEmailNotice'));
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
          {t('instituteSignup.title')}
        </motion.h1>
      )}
      {!embedded && (
        <motion.p variants={authItemVariants} className="mt-2 mb-8 text-sm text-ink-muted">
          {t('instituteSignup.subtitle')}
        </motion.p>
      )}

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {/* ── Institute info ── */}
        <motion.div variants={authItemVariants} className="col-span-full">
          <SectionLabel icon={Building2} label={t('instituteSignup.sectionInstitute')} />
        </motion.div>

        <motion.div variants={authItemVariants}>
          <Field
            id="instituteName"
            label={t('instituteSignup.name')}
            placeholder={t('instituteSignup.namePlaceholder')}
            value={fields.instituteName}
            onChange={(v) => set('instituteName', v)}
            error={errors.instituteName}
            autoComplete="organization"
          />
        </motion.div>
        <motion.div variants={authItemVariants}>
          <Field
            id="contactEmail"
            label={t('instituteSignup.contactEmail')}
            type="email"
            placeholder={t('instituteSignup.contactEmailPlaceholder')}
            value={fields.contactEmail}
            onChange={(v) => set('contactEmail', v)}
            error={errors.contactEmail}
            autoComplete="email"
          />
        </motion.div>
        <motion.div variants={authItemVariants}>
          <Field
            id="contactPhone"
            label={t('instituteSignup.phone')}
            type="tel"
            placeholder={t('instituteSignup.phonePlaceholder')}
            value={fields.contactPhone}
            onChange={(v) => set('contactPhone', v)}
            error={errors.contactPhone}
            autoComplete="tel"
            icon={Phone}
          />
        </motion.div>
        <motion.div variants={authItemVariants}>
          <Field
            id="city"
            label={t('instituteSignup.city')}
            placeholder={t('instituteSignup.cityPlaceholder')}
            value={fields.city}
            onChange={(v) => set('city', v)}
            error={errors.city}
            icon={MapPin}
          />
        </motion.div>
        <motion.div variants={authItemVariants} className="sm:col-span-2 lg:col-span-2">
          <label htmlFor="description" className="block text-sm font-medium text-ink mb-1.5">
            {t('instituteSignup.description')}{' '}
            <span className="font-normal text-ink-muted">{t('instituteSignup.optional')}</span>
          </label>
          <textarea
            id="description"
            rows={2}
            placeholder={t('instituteSignup.descriptionPlaceholder')}
            value={fields.description}
            onChange={(e) => set('description', e.target.value)}
            className={cn(
              'w-full resize-none rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60',
              'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors',
              errors.description ? 'border-accent-warm' : 'border-border',
            )}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-accent-warm">{errors.description}</p>
          )}
        </motion.div>

        {/* ── Admin account ── */}
        <motion.div variants={authItemVariants} className="col-span-full mt-1">
          <SectionLabel icon={User} label={t('instituteSignup.sectionAdmin')} />
        </motion.div>
        {/* Account fields pair up 2-across so none dangles alone */}
        <div className="col-span-full grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <motion.div variants={authItemVariants}>
            <Field
              id="ownerFullName"
              label={t('instituteSignup.fullName')}
              placeholder={t('instituteSignup.fullNamePlaceholder')}
              value={fields.ownerFullName}
              onChange={(v) => set('ownerFullName', v)}
              error={errors.ownerFullName}
              autoComplete="name"
            />
          </motion.div>
          <motion.div variants={authItemVariants}>
            <Field
              id="adminEmail"
              label={t('instituteSignup.adminEmail')}
              type="email"
              placeholder={t('instituteSignup.adminEmailPlaceholder')}
              value={fields.adminEmail}
              onChange={(v) => set('adminEmail', v)}
              error={errors.adminEmail}
              autoComplete="email"
              icon={Mail}
            />
          </motion.div>
          <motion.div variants={authItemVariants}>
            <PasswordField
              id="password"
              label={t('instituteSignup.password')}
              placeholder={t('instituteSignup.passwordPlaceholder')}
              value={fields.password}
              onChange={(v) => set('password', v)}
              error={errors.password}
              show={showPassword}
              onToggle={() => setShowPassword((s) => !s)}
            />
          </motion.div>
          <motion.div variants={authItemVariants}>
            <PasswordField
              id="confirmPassword"
              label={t('instituteSignup.confirmPassword')}
              placeholder={t('instituteSignup.confirmPlaceholder')}
              value={fields.confirmPassword}
              onChange={(v) => set('confirmPassword', v)}
              error={errors.confirmPassword}
              show={showConfirm}
              onToggle={() => setShowConfirm((s) => !s)}
            />
          </motion.div>
        </div>

        {/* ── Payment proof ── */}
        <motion.div variants={authItemVariants} className="col-span-full mt-1">
          <SectionLabel icon={Receipt} label={t('instituteSignup.sectionPayment')} />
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
        <motion.div variants={authItemVariants} className="col-span-full flex items-start gap-3">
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
        {errors.terms && <p className="col-span-full text-xs text-accent-warm -mt-3">{errors.terms}</p>}

        {/* ── Submit error ── */}
        {submitError && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="col-span-full rounded-xl border border-accent-warm/30 bg-accent-warm/8 px-4 py-2.5 text-sm text-accent-warm"
          >
            {submitError}
          </motion.p>
        )}

        {/* ── Submit ── */}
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
              {t('instituteSignup.submit')} <ArrowRight className="h-4 w-4" />
            </>
          )}
        </motion.button>

        {/* ── Footer ── */}
        {!embedded && (
          <motion.p variants={authItemVariants} className="col-span-full text-center text-sm text-ink-muted">
            {t('instituteSignup.haveAccount')}{' '}
            <Link to="/login" className="font-medium text-ink hover:text-accent transition-colors">
              {t('instituteSignup.signIn')}
            </Link>
          </motion.p>
        )}
      </form>
    </Wrapper>
  );
}

// ── Local sub-components ──────────────────────────────────────────────────────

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
  id, label, type = 'text', placeholder, value, onChange, error, autoComplete, icon: Icon,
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
