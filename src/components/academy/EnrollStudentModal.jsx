import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, UserPlus, GraduationCap, Phone } from 'lucide-react';
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { listClassesForDropdown } from '@/lib/queries/academyStudents';
import { cn } from '@/lib/cn';

// Validation. Phone is optional but if provided must be parseable (≥10 digits).
const schema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters').max(80, 'Keep under 80 characters'),
  class_id:  z.string().uuid('Pick a class'),
  phone:     z
    .string()
    .optional()
    .refine(
      (v) => !v || v.replace(/[^\d]/g, '').length >= 10,
      'Enter a valid phone number',
    ),
});

const ENROLL_ERROR_MESSAGES = {
  unauthorized:        'You need to sign in again to enroll students.',
  forbidden:           'Only an active academy owner can enroll students.',
  academy_suspended:   "Your academy is suspended. Enrollment is paused.",
  invalid_request:     'Please check the form and try again.',
  server_error:        "Something went wrong on our end. Please try again.",
};

export default function EnrollStudentModal({ open, onClose, onSuccess }) {
  const academy = useAuthStore((s) => s.academy);
  const [classes, setClasses]   = useState([]);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [fields, setFields]     = useState({ full_name: '', class_id: '', phone: '' });
  const [errors, setErrors]     = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting]   = useState(false);

  // Reset every time the modal opens
  useEffect(() => {
    if (!open) return;
    setFields({ full_name: '', class_id: '', phone: '' });
    setErrors({});
    setSubmitError('');
    setSubmitting(false);

    if (!academy?.id) return;
    (async () => {
      setLoadingClasses(true);
      const { data, error } = await listClassesForDropdown(academy.id);
      if (error) toast.error(error.message);
      setClasses(data);
      setLoadingClasses(false);
    })();
  }, [open, academy?.id]);

  function set(name, value) {
    setFields((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
    if (submitError)  setSubmitError('');
  }

  async function handleSubmit(e) {
    e?.preventDefault?.();

    const parsed = schema.safeParse({
      full_name: fields.full_name.trim(),
      class_id:  fields.class_id,
      phone:     fields.phone.trim() || undefined,
    });
    if (!parsed.success) {
      const fe = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0];
        if (k && !fe[k]) fe[k] = issue.message;
      }
      setErrors(fe);
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    const { data, error } = await supabase.functions.invoke('enroll-student', {
      body: parsed.data,
    });

    setSubmitting(false);

    if (error) {
      const code = await readErrorCode(error);
      setSubmitError(ENROLL_ERROR_MESSAGES[code] ?? ENROLL_ERROR_MESSAGES.server_error);
      return;
    }
    if (data?.error) {
      setSubmitError(ENROLL_ERROR_MESSAGES[data.error] ?? ENROLL_ERROR_MESSAGES.server_error);
      return;
    }

    toast.success('Student added to pending list. Approve to issue credentials.');
    onSuccess?.(data);
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[200] flex items-center justify-center px-4 py-6"
          style={{ background: 'rgba(0,0,0,0.42)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit   ={{ opacity: 0, y: 8,  scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="enroll-modal-title"
            className="relative w-full max-w-md rounded-3xl bg-surface shadow-lift border border-border p-6"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-ink/5 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-premium/10 text-premium">
                <UserPlus className="h-5 w-5" />
              </span>
              <div>
                <h2
                  id="enroll-modal-title"
                  className="font-display text-lg font-semibold tracking-tight text-ink"
                >
                  Enroll a student
                </h2>
                <p className="text-xs text-ink-muted">
                  We'll generate a secret key — you'll share it after approval.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <Field
                id="full_name"
                label="Full name"
                placeholder="Ayesha Khan"
                value={fields.full_name}
                onChange={(v) => set('full_name', v)}
                error={errors.full_name}
              />

              <div>
                <label htmlFor="class_id" className="block text-sm font-medium text-ink mb-1.5">
                  Class
                </label>
                <div className="relative">
                  <GraduationCap className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
                  <select
                    id="class_id"
                    value={fields.class_id}
                    onChange={(e) => set('class_id', e.target.value)}
                    disabled={loadingClasses || classes.length === 0}
                    className={cn(
                      'w-full rounded-xl border bg-canvas text-sm text-ink appearance-none cursor-pointer',
                      'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors',
                      'py-2.5 pl-9 pr-9',
                      errors.class_id ? 'border-accent-warm' : 'border-border',
                      !fields.class_id && 'text-ink-muted/60',
                    )}
                  >
                    <option value="" disabled>
                      {loadingClasses
                        ? 'Loading classes…'
                        : classes.length === 0
                          ? 'No classes — create one first'
                          : 'Pick a class'}
                    </option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        Class {c.grade} · {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.class_id && <p className="mt-1 text-xs text-accent-warm">{errors.class_id}</p>}
              </div>

              <Field
                id="phone"
                label={<>Phone <span className="font-normal text-ink-muted">(optional, enables WhatsApp send)</span></>}
                type="tel"
                placeholder="+92 309 3885154"
                value={fields.phone}
                onChange={(v) => set('phone', v)}
                error={errors.phone}
                icon={Phone}
              />

              {submitError && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-accent-warm/30 bg-accent-warm/8 px-4 py-2.5 text-sm text-accent-warm"
                >
                  {submitError}
                </motion.p>
              )}

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-ink/5 transition-colors disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || classes.length === 0}
                  className={cn(
                    'rounded-xl px-4 py-2 text-sm font-display font-semibold text-white tracking-tight',
                    'bg-premium hover:opacity-90 shadow-soft transition-all',
                    'disabled:opacity-60 disabled:cursor-not-allowed',
                  )}
                >
                  {submitting ? 'Enrolling…' : 'Enroll student'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── helpers ─────────────────────────────────────────────────────────────────

async function readErrorCode(error) {
  try {
    const body = await error?.context?.json?.();
    if (body && typeof body.error === 'string') return body.error;
  } catch {
    /* fall through */
  }
  return 'server_error';
}

function Field({ id, label, type = 'text', placeholder, value, onChange, error, icon: Icon }) {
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
          className={cn(
            'w-full rounded-xl border bg-canvas text-sm text-ink placeholder:text-ink-muted/60',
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
