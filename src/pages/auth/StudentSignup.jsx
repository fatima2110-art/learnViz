import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, User, Mail, Lock, Phone, MapPin,
  GraduationCap, Eye, EyeOff,
} from 'lucide-react';
import { z } from 'zod';
import { signUpStudentIndividual } from '@/lib/auth';
import { AuthLayout, authItemVariants } from '@/components/auth/AuthLayout';
import { cn } from '@/lib/cn';

// ── Zod schema ────────────────────────────────────────────────────────────────

const schema = z
  .object({
    fullName:        z.string().min(2, 'Full name must be at least 2 characters'),
    email:           z.string().email('Enter a valid email address'),
    password:        z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    phone:           z.string().optional(),
    grade:           z.coerce.number().int().min(9, 'Pick your grade').max(12, 'Pick your grade'),
    city:            z.string().min(2, 'City is required'),
    terms:           z.literal(true, {
      errorMap: () => ({ message: 'You must accept the terms to continue' }),
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const INITIAL = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
  grade: '',
  city: '',
  terms: false,
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function StudentSignup() {
  const navigate = useNavigate();
  const [fields, setFields]           = useState(INITIAL);
  const [errors, setErrors]           = useState({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading]         = useState(false);
  const [showPwd, setShowPwd]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  function set(name, value) {
    setFields((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (submitError) setSubmitError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const parsed = schema.safeParse({ ...fields, terms: fields.terms || undefined });
    if (!parsed.success) {
      const fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    setSubmitError('');

    const { error, needsEmailConfirmation } = await signUpStudentIndividual({
      email:    fields.email,
      password: fields.password,
      fullName: fields.fullName,
      phone:    fields.phone,
      grade:    parsed.data.grade,
      city:     fields.city,
    });

    setLoading(false);

    if (error) {
      setSubmitError(error.message);
      return;
    }

    if (needsEmailConfirmation) {
      navigate('/signup/student/confirm', { replace: true });
      return;
    }

    navigate('/student/pending', { replace: true });
  }

  return (
    <AuthLayout>
      <motion.h1
        variants={authItemVariants}
        className="font-display text-3xl font-semibold tracking-tight text-ink"
      >
        Create your student account
      </motion.h1>
      <motion.p variants={authItemVariants} className="mt-2 mb-8 text-sm text-ink-muted">
        Join VisioLab to learn your PTB curriculum visually. Accounts go through
        a quick review before you can start — usually within 24 hours.
      </motion.p>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <motion.div variants={authItemVariants}>
          <Field
            id="fullName"
            label="Full name"
            placeholder="Ayesha Khan"
            value={fields.fullName}
            onChange={(v) => set('fullName', v)}
            error={errors.fullName}
            icon={User}
            autoComplete="name"
          />
        </motion.div>

        <motion.div variants={authItemVariants}>
          <Field
            id="email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={fields.email}
            onChange={(v) => set('email', v)}
            error={errors.email}
            icon={Mail}
            autoComplete="email"
          />
        </motion.div>

        <motion.div variants={authItemVariants} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <PasswordField
            id="password"
            label="Password"
            placeholder="At least 8 characters"
            value={fields.password}
            onChange={(v) => set('password', v)}
            error={errors.password}
            show={showPwd}
            onToggle={() => setShowPwd((s) => !s)}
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
        </motion.div>

        <motion.div variants={authItemVariants} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            id="phone"
            label={<>Phone <span className="font-normal text-ink-muted">(optional)</span></>}
            type="tel"
            placeholder="+92 309 3885154"
            value={fields.phone}
            onChange={(v) => set('phone', v)}
            error={errors.phone}
            icon={Phone}
            autoComplete="tel"
          />
          <GradeSelect
            value={fields.grade}
            onChange={(v) => set('grade', v)}
            error={errors.grade}
          />
        </motion.div>

        <motion.div variants={authItemVariants}>
          <Field
            id="city"
            label="City"
            placeholder="Lahore"
            value={fields.city}
            onChange={(v) => set('city', v)}
            error={errors.city}
            icon={MapPin}
          />
        </motion.div>

        <motion.div variants={authItemVariants} className="flex items-start gap-3 pt-1">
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
        {errors.terms && <p className="-mt-2 text-xs text-accent-warm">{errors.terms}</p>}

        {submitError && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-accent-warm/30 bg-accent-warm/8 px-4 py-2.5 text-sm text-accent-warm"
          >
            {submitError}
          </motion.p>
        )}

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
              Create account <ArrowRight className="h-4 w-4" />
            </>
          )}
        </motion.button>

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

// ── Sub-components ────────────────────────────────────────────────────────────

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

function GradeSelect({ value, onChange, error }) {
  return (
    <div>
      <label htmlFor="grade" className="block text-sm font-medium text-ink mb-1.5">
        Grade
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
          <option value="" disabled>Pick your grade</option>
          <option value="9">Class 9</option>
          <option value="10">Class 10</option>
          <option value="11">Class 11</option>
          <option value="12">Class 12</option>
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
