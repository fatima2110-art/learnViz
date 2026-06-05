import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X, KeyRound, Copy, MessageSquare, Phone, Check,
  GraduationCap, Globe, Sparkles,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { formatKey, buildCredentialMessage, buildWhatsAppLink } from '@/lib/keyGenerator';
import { cn } from '@/lib/cn';

// CredentialsModal
// ────────────────
// Shown once after a student is approved (modal pops automatically), or
// re-opened from the Students page via "View credentials". Surfaces the
// secret key + a copy-paste message + a WhatsApp deep link.
//
// Props:
//   open          : boolean
//   onClose       : () => void
//   credential    : { studentName, studentPhone, classGrade, className, key }
//   academyName?  : string  — falls back to store
//   title?        : string  — defaults to "Student approved"
export default function CredentialsModal({
  open,
  onClose,
  credential,
  academyName,
  title = 'Student approved',
}) {
  const storeAcademy = useAuthStore((s) => s.academy);
  const [copiedKey, setCopiedKey]         = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);

  if (!credential) credential = {};
  const {
    studentName  = 'Student',
    studentPhone = null,
    classGrade   = null,
    className    = null,
    key          = '',
  } = credential;

  const resolvedAcademyName = academyName ?? storeAcademy?.name ?? 'Your Academy';
  const loginUrl =
    import.meta.env.VITE_LOGIN_URL ??
    (typeof window !== 'undefined' ? `${window.location.origin}/login` : 'https://visiolab.pk/login');

  const formattedKey = formatKey(key);
  const fullMessage  = buildCredentialMessage({
    studentName,
    key,
    loginUrl,
    academyName: resolvedAcademyName,
  });
  const waLink       = buildWhatsAppLink(studentPhone, fullMessage);

  async function copyToClipboard(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      if (label === 'key')      { setCopiedKey(true);     setTimeout(() => setCopiedKey(false), 1600); }
      if (label === 'message')  { setCopiedMessage(true); setTimeout(() => setCopiedMessage(false), 1600); }
      toast.success(label === 'key' ? 'Secret key copied' : 'Full message copied');
    } catch {
      toast.error("Couldn't copy — please copy manually.");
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
          className="fixed inset-0 z-[200] flex items-center justify-center px-4 py-6 overflow-y-auto"
          style={{ background: 'rgba(0,0,0,0.45)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit   ={{ opacity: 0, y: 8,  scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="credentials-modal-title"
            className="relative w-full max-w-lg rounded-3xl bg-surface shadow-lift border border-border p-6 my-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-ink/5 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-premium/10 text-premium">
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <h2
                  id="credentials-modal-title"
                  className="font-display text-lg font-semibold tracking-tight text-ink"
                >
                  {title}
                </h2>
                <p className="text-xs text-ink-muted">
                  Share this key with the student — they'll need it to sign in.
                </p>
              </div>
            </div>

            {/* Credential card */}
            <div
              className="rounded-2xl border border-border p-5"
              style={{ background: 'linear-gradient(135deg, #F0FDF9 0%, #ECFDF5 100%)' }}
            >
              <p className="text-[11px] font-semibold uppercase tracking-widest text-premium mb-1">
                {resolvedAcademyName}
              </p>
              <div className="flex items-baseline gap-2 flex-wrap mb-3">
                <p className="font-display text-base font-semibold text-ink">
                  {studentName}
                </p>
                {classGrade && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-premium border border-premium/20">
                    <GraduationCap className="h-3 w-3" />
                    Class {classGrade}{className ? ` · ${className}` : ''}
                  </span>
                )}
              </div>

              {/* Big key */}
              <div className="rounded-xl bg-white border border-border px-4 py-4 mb-3">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted mb-1.5">
                  Secret Key
                </p>
                <p
                  className="font-mono text-xl sm:text-2xl font-bold tracking-[0.18em] text-ink select-all"
                  style={{ wordSpacing: '0.1em' }}
                >
                  {formattedKey || '—'}
                </p>
              </div>

              {/* Login URL */}
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <Globe className="h-3.5 w-3.5" />
                <span>Login at</span>
                <span className="font-mono text-ink">{loginUrl}</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => copyToClipboard(formattedKey, 'key')}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  copiedKey
                    ? 'bg-premium/10 text-premium border border-premium/30'
                    : 'border border-border bg-surface text-ink hover:bg-ink/5',
                )}
              >
                {copiedKey ? <Check className="h-3.5 w-3.5" /> : <KeyRound className="h-3.5 w-3.5" />}
                {copiedKey ? 'Copied!' : 'Copy key'}
              </button>

              <button
                type="button"
                onClick={() => copyToClipboard(fullMessage, 'message')}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  copiedMessage
                    ? 'bg-accent/10 text-accent border border-accent/30'
                    : 'border border-border bg-surface text-ink hover:bg-ink/5',
                )}
              >
                {copiedMessage ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedMessage ? 'Copied!' : 'Copy message'}
              </button>

              {waLink ? (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-premium px-3 py-2.5 text-sm font-display font-semibold text-white shadow-soft hover:opacity-90 transition-all"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              ) : (
                <span
                  title="No phone number — add one to enable WhatsApp send"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-canvas px-3 py-2.5 text-sm font-medium text-ink-muted/60 border border-border cursor-not-allowed"
                >
                  <Phone className="h-3.5 w-3.5" />
                  No phone
                </span>
              )}
            </div>

            {/* Footer note */}
            <p className="mt-4 text-[11px] text-ink-muted text-center leading-relaxed">
              The student can sign in immediately. Re-open this dialog any time
              from the Students page if the key is lost.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
