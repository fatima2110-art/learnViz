import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, GraduationCap } from 'lucide-react';
import { z } from 'zod';
import { cn } from '@/lib/cn';

const schema = z.object({
  grade: z.coerce.number().int().min(9, 'Pick a grade').max(12, 'Pick a grade'),
  name:  z.string().min(2, 'Name must be at least 2 characters').max(50, 'Keep under 50 characters'),
});

// AddClassModal
// ─────────────
// Caller passes onConfirm({ grade, name }) — this component validates inputs
// with Zod and forwards on success. The caller owns the actual insert.
export default function AddClassModal({ open, onClose, onConfirm }) {
  const [grade, setGrade]   = useState('');
  const [name, setName]     = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setGrade('');
      setName('');
      setErrors({});
      setSubmitting(false);
    }
  }, [open]);

  async function handleSubmit(e) {
    e?.preventDefault?.();
    const parsed = schema.safeParse({ grade, name: name.trim() });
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
    try {
      await onConfirm(parsed.data);
    } finally {
      setSubmitting(false);
    }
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
            aria-labelledby="add-class-title"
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
                <GraduationCap className="h-5 w-5" />
              </span>
              <div>
                <h2
                  id="add-class-title"
                  className="font-display text-lg font-semibold tracking-tight text-ink"
                >
                  Add a class
                </h2>
                <p className="text-xs text-ink-muted">
                  Create a class group inside your academy.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="grade" className="block text-sm font-medium text-ink mb-1.5">
                  Grade
                </label>
                <select
                  id="grade"
                  value={grade}
                  onChange={(e) => {
                    setGrade(e.target.value);
                    if (errors.grade) setErrors((p) => ({ ...p, grade: undefined }));
                  }}
                  className={cn(
                    'w-full rounded-xl border bg-canvas py-2.5 px-3.5 text-sm text-ink',
                    'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors',
                    !grade && 'text-ink-muted/60',
                    errors.grade ? 'border-accent-warm' : 'border-border',
                  )}
                >
                  <option value="" disabled>Pick a grade</option>
                  <option value="9">Class 9</option>
                  <option value="10">Class 10</option>
                  <option value="11">Class 11</option>
                  <option value="12">Class 12</option>
                </select>
                {errors.grade && <p className="mt-1 text-xs text-accent-warm">{errors.grade}</p>}
              </div>

              <div>
                <label htmlFor="className" className="block text-sm font-medium text-ink mb-1.5">
                  Class name
                </label>
                <input
                  id="className"
                  type="text"
                  value={name}
                  placeholder="e.g. Morning · Section A"
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                  }}
                  className={cn(
                    'w-full rounded-xl border bg-canvas py-2.5 px-3.5 text-sm text-ink placeholder:text-ink-muted/60',
                    'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors',
                    errors.name ? 'border-accent-warm' : 'border-border',
                  )}
                />
                {errors.name && <p className="mt-1 text-xs text-accent-warm">{errors.name}</p>}
              </div>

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
                  disabled={submitting}
                  className={cn(
                    'rounded-xl px-4 py-2 text-sm font-display font-semibold text-white tracking-tight',
                    'bg-premium hover:opacity-90 shadow-soft transition-all',
                    'disabled:opacity-60 disabled:cursor-not-allowed',
                  )}
                >
                  {submitting ? 'Creating…' : 'Create class'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
