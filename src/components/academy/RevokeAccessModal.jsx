import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Ban } from 'lucide-react';
import { cn } from '@/lib/cn';

// RevokeAccessModal
// ─────────────────
// Confirms a hard-stop revocation of a student's access. The caller wires
// onConfirm(reason) to do both writes (users.suspended + secret_keys.revoked).
export default function RevokeAccessModal({
  open,
  student,             // { full_name }
  onClose,
  onConfirm,           // (reason: string) => Promise<void>
}) {
  const [reason, setReason]         = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched]       = useState(false);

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
            aria-labelledby="revoke-title"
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
                <Ban className="h-5 w-5" />
              </span>
              <div>
                <h2
                  id="revoke-title"
                  className="font-display text-lg font-semibold tracking-tight text-ink"
                >
                  Revoke access
                </h2>
                {student?.full_name && (
                  <p className="text-xs text-ink-muted">{student.full_name}</p>
                )}
              </div>
            </div>

            <p className="text-sm text-ink-muted mb-3 leading-relaxed">
              The student's secret key will be revoked and their account
              suspended. They will lose access immediately — re-enroll them if
              this needs to be reversed.
            </p>

            <label htmlFor="revoke-reason" className="block text-sm font-medium text-ink mb-1.5">
              Reason
            </label>
            <textarea
              id="revoke-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="e.g. Student transferred to another batch"
              className={cn(
                'w-full resize-none rounded-xl border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60',
                'focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors',
                (touched && invalid) ? 'border-accent-warm' : 'border-border',
              )}
            />
            {touched && invalid && (
              <p className="mt-1 text-xs text-accent-warm">
                Please write at least 5 characters.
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
                {submitting ? 'Revoking…' : 'Revoke access'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
