import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ShieldOff } from 'lucide-react';
import { cn } from '@/lib/cn';

// RejectStudentModal
// ──────────────────
// Confirmation modal for the moderation `Reject` action. The actual mutation
// is owned by the caller — this component just collects a reason and a
// confirmation, then hands the reason back via onConfirm.
export default function RejectStudentModal({
  open,
  student,             // { full_name, email }
  onClose,
  onConfirm,           // (reason: string) => Promise<void>
}) {
  const [reason, setReason]   = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState(false);

  // Reset every time the modal opens for a new student
  useEffect(() => {
    if (open) {
      setReason('');
      setTouched(false);
      setSubmitting(false);
    }
  }, [open, student?.id]);

  const trimmed = reason.trim();
  const invalid = trimmed.length < 5;

  async function handleConfirm() {
    setTouched(true);
    if (invalid) return;
    setSubmitting(true);
    try {
      await onConfirm(trimmed);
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
            aria-labelledby="reject-modal-title"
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

            <div className="flex items-center gap-3 mb-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-warm/10 text-accent-warm">
                <ShieldOff className="h-5 w-5" />
              </span>
              <div>
                <h2
                  id="reject-modal-title"
                  className="font-display text-lg font-semibold tracking-tight text-ink"
                >
                  Reject application
                </h2>
                {student && (
                  <p className="text-xs text-ink-muted">
                    {student.full_name ?? 'Student'} · {student.email}
                  </p>
                )}
              </div>
            </div>

            <p className="text-sm text-ink-muted mb-3 leading-relaxed">
              The student will see this reason on their pending screen.
              Their account will be moved to <strong className="text-ink">suspended</strong>.
            </p>

            <label htmlFor="reject-reason" className="block text-sm font-medium text-ink mb-1.5">
              Reason
            </label>
            <textarea
              id="reject-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="e.g. We couldn't verify your school affiliation"
              className={cn(
                'w-full resize-none rounded-xl border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60',
                'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors',
                (touched && invalid) ? 'border-accent-warm' : 'border-border',
              )}
            />
            {touched && invalid && (
              <p className="mt-1 text-xs text-accent-warm">
                Please write at least 5 characters so the student understands why.
              </p>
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
                type="button"
                onClick={handleConfirm}
                disabled={submitting}
                className={cn(
                  'rounded-xl px-4 py-2 text-sm font-display font-semibold text-white tracking-tight',
                  'bg-accent-warm hover:opacity-90 shadow-soft transition-all',
                  'disabled:opacity-60 disabled:cursor-not-allowed',
                )}
              >
                {submitting ? 'Rejecting…' : 'Confirm reject'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
