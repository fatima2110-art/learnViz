import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, User, Lock, Phone, Mail, MapPin, FileText, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { z } from 'zod';
import { signUpAcademyOwner } from '@/lib/auth';
import { AuthLayout, authItemVariants } from '@/components/auth/AuthLayout';
import { cn } from '@/lib/cn';

// ── Zod schema ────────────────────────────────────────────────────────────────

const schema = z
  .object({
    academyName:   z.string().min(2, 'Academy name must be at least 2 characters'),
    contactEmail:  z.string().email('Enter a valid academy contact email'),
    contactPhone:  z.string().min(10, 'Enter a valid WhatsApp / contact number'),
    ownerFullName: z.string().min(2, 'Full name must be at least 2 characters'),
    ownerEmail:    z.string().email('Enter a valid email address for login'),
    password:      z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    city:          z.string().min(2, 'City is required'),
    description:   z.string().max(500, 'Keep description under 500 characters').optional(),
    terms:         z.literal(true, {
      errorMap: () => ({ message: 'You must accept the terms to continue' }),
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ── Field config ──────────────────────────────────────────────────────────────

const INITIAL = {
  academyName: '',
  contactEmail: '',
  contactPhone: '',
  ownerFullName: '',
  ownerEmail: '',
  password: '',
  confirmPassword: '',
  city: '',
  description: '',
  terms: false,
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function AcademySignup() {
  const navigate = useNavigate();

  const [fields, setFields] = useState(INITIAL);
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

  async function handleSubmit(e) {
    e.preventDefault();

    const result = schema.safeParse({ ...fields, terms: fields.terms || undefined });
    if (!result.success) {
      const fieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0];
        if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    setSubmitError('');

    const { error, needsEmailConfirmation } = await signUpAcademyOwner({
      ownerEmail:    fields.ownerEmail,
      password:      fields.password,
      ownerFullName: fields.ownerFullName,
      academyName:   fields.academyName,
      contactEmail:  fields.contactEmail,
      contactPhone:  fields.contactPhone,
      city:          fields.city,
      description:   fields.description,
    });

    setLoading(false);

    if (error) {
      setSubmitError(error.message);
      return;
    }

    if (needsEmailConfirmation) {
      navigate('/signup/academy/confirm', { replace: true });
      return;
    }

    navigate('/academy/welcome', { replace: true });
  }

  return (
    <AuthLayout>
      <motion.h1
        variants={authItemVariants}
        className="font-display text-3xl font-semibold tracking-tight text-ink"
      >
        Register your academy
      </motion.h1>
      <motion.p variants={authItemVariants} className="mt-2 mb-8 text-sm text-ink-muted">
        Set up your VisioLab academy in under two minutes. No payment required to start.
      </motion.p>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* ── Academy info ── */}
        <motion.div variants={authItemVariants}>
          <SectionLabel icon={Building2} label="Academy information" />
          <div className="mt-3 space-y-4">
            <Field
              id="academyName"
              label="Academy name"
              placeholder="Bright Future Academy"
              value={fields.academyName}
              onChange={(v) => set('academyName', v)}
              error={errors.academyName}
              autoComplete="organization"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                id="contactEmail"
                label="Contact email"
                type="email"
                placeholder="info@brightfuture.pk"
                value={fields.contactEmail}
                onChange={(v) => set('contactEmail', v)}
                error={errors.contactEmail}
                autoComplete="email"
              />
              <Field
                id="contactPhone"
                label="WhatsApp / phone"
                type="tel"
                placeholder="+92 309 3885154"
                value={fields.contactPhone}
                onChange={(v) => set('contactPhone', v)}
                error={errors.contactPhone}
                autoComplete="tel"
                icon={Phone}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                id="city"
                label="City"
                placeholder="Lahore"
                value={fields.city}
                onChange={(v) => set('city', v)}
                error={errors.city}
                icon={MapPin}
              />
              <div />
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-ink mb-1.5">
                Brief description{' '}
                <span className="font-normal text-ink-muted">(optional)</span>
              </label>
              <textarea
                id="description"
                rows={2}
                placeholder="Tell students a little about your academy…"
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
            </div>
          </div>
        </motion.div>

        {/* ── Owner / login details ── */}
        <motion.div variants={authItemVariants}>
          <SectionLabel icon={User} label="Your account (academy owner)" />
          <div className="mt-3 space-y-4">
            <Field
              id="ownerFullName"
              label="Full name"
              placeholder="Hassan Raza"
              value={fields.ownerFullName}
              onChange={(v) => set('ownerFullName', v)}
              error={errors.ownerFullName}
              autoComplete="name"
            />
            <Field
              id="ownerEmail"
              label="Email (used to log in)"
              type="email"
              placeholder="hassan@brightfuture.pk"
              value={fields.ownerEmail}
              onChange={(v) => set('ownerEmail', v)}
              error={errors.ownerEmail}
              autoComplete="email"
              icon={Mail}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <PasswordField
                id="password"
                label="Password"
                placeholder="At least 8 characters"
                value={fields.password}
                onChange={(v) => set('password', v)}
                error={errors.password}
                show={showPassword}
                onToggle={() => setShowPassword((s) => !s)}
              />
              <PasswordField
                id="confirmPassword"
                label="Confirm password"
                placeholder="Repeat password"
                value={fields.confirmPassword}
                onChange={(v) => set('confirmPassword', v)}
                error={errors.confirmPassword}
                show={showConfirm}
                onToggle={() => setShowConfirm((s) => !s)}
              />
            </div>
          </div>
        </motion.div>

        {/* ── Terms ── */}
        <motion.div variants={authItemVariants} className="flex items-start gap-3">
          <input
            id="terms"
            type="checkbox"
            checked={fields.terms}
            onChange={(e) => set('terms', e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-border accent-accent"
          />
          <label htmlFor="terms" className="text-sm text-ink-muted leading-snug">
            I agree to the{' '}
            <Link to="/terms" className="text-ink underline underline-offset-2 hover:text-accent">
              terms of service
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="text-ink underline underline-offset-2 hover:text-accent">
              privacy policy
            </Link>
          </label>
        </motion.div>
        {errors.terms && (
          <p className="text-xs text-accent-warm -mt-3">{errors.terms}</p>
        )}

        {/* ── Submit error ── */}
        {submitError && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-accent-warm/30 bg-accent-warm/8 px-4 py-2.5 text-sm text-accent-warm"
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
            'w-full flex items-center justify-center gap-2 rounded-xl px-5 py-3',
            'bg-accent font-display text-sm font-semibold text-white tracking-tight',
            'shadow-soft hover:shadow-lift transition-all duration-200',
            'disabled:opacity-60 disabled:cursor-not-allowed',
          )}
        >
          {loading ? (
            <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
          ) : (
            <>
              Create academy <ArrowRight className="h-4 w-4" />
            </>
          )}
        </motion.button>

        {/* ── Footer ── */}
        <motion.p variants={authItemVariants} className="text-center text-sm text-ink-muted">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-ink hover:text-accent transition-colors"
          >
            Sign in
          </Link>
        </motion.p>
      </form>
    </AuthLayout>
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
  id, label, type = 'text', placeholder, value, onChange, error,
  autoComplete, icon: Icon,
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
          autoComplete={id === 'password' ? 'new-password' : 'new-password'}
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
