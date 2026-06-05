import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X, KeyRound, Copy, Check, Sparkles, GraduationCap, MessageSquare,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { formatKey, buildCredentialMessage, buildWhatsAppLink } from '@/lib/keyGenerator';
import { cn } from '@/lib/cn';

// BulkApproveModal
// ────────────────
// Shown after a bulk approval finishes. Lists every freshly-approved student
// with their key, a per-row copy button, and a per-row WhatsApp button when
// the student row carries a phone. A header "Copy all" dumps the entire
// roster as a single block of text the owner can paste into a group chat or
// spreadsheet.
//
// Props:
//   open          : boolean
//   onClose       : () => void
//   academyName   : string
//   credentials   : Array<{ student_id, student_name, key, class_name, class_grade }>
//   studentsById  : Map<id, { phone? }>  — used to enable WhatsApp per row
export default function BulkApproveModal({
  open, onClose, academyName, credentials = [], studentsById,
}) {
  const storeAcademy = useAuthStore((s) => s.academy);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedRowId, setCopiedRowId] = useState(null);

  const resolvedAcademyName = academyName ?? storeAcademy?.name ?? 'Your Academy';
  const loginUrl =
    import.meta.env.VITE_LOGIN_URL ??
    (typeof window !== 'undefined' ? `${window.location.origin}/login` : 'https://visiolab.pk/login');

  function fullMessageFor(cred) {
    return buildCredentialMessage({
      studentName: cred.student_name,
      key: cred.key,
      loginUrl,
      academyName: resolvedAcademyName,
    });
  }

  function bulkRoster() {
    if (!credentials.length) return '';
    const header = `${resolvedAcademyName} — VisioLab credentials\nLogin: ${loginUrl}\n\n`;
    const body = credentials
      .map(
        (c) =>
          `${c.student_name}` +
          (c.class_grade ? ` (Class ${c.class_grade}${c.class_name ? ` · ${c.class_name}` : ''})` : '') +
          ` — ${formatKey(c.key)}`,
      )
      .join('\n');
    return header + body;
  }

  async function copyOne(cred) {
    try {
      await navigator.clipboard.writeText(formatKey(cred.key));
      setCopiedRowId(cred.student_id);
      setTimeout(() => setCopiedRowId(null), 1400);
      toast.success(`Key copied for ${cred.student_name}`);
    } catch {
      toast.error("Couldn't copy — please copy manually.");
    }
  }

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(bulkRoster());
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1600);
      toast.success('Roster copied');
    } catch {
      toast.error("Couldn't copy roster.");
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
            aria-labelledby="bulk-approve-title"
            className="relative w-full max-w-2xl rounded-3xl bg-surface shadow-lift border border-border my-auto"
            style={{ maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
          >
            {/* Header */}
            <div className="px-6 pt-6 pb-4 border-b border-border">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-ink/5 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3 mb-1">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-premium/10 text-premium">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id="bulk-approve-title"
                    className="font-display text-lg font-semibold tracking-tight text-ink"
                  >
                    {credentials.length} student{credentials.length === 1 ? '' : 's'} approved
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Share each key with the student before the modal closes — you can re-open
                    individual cards from the Students page.
                  </p>
                </div>
              </div>
            </div>

            {/* List */}
            <div className="overflow-y-auto flex-1 px-6 py-4">
              {credentials.length === 0 ? (
                <p className="text-sm text-ink-muted text-center py-8">
                  No credentials returned.
                </p>
              ) : (
                <ul className="space-y-3">
                  {credentials.map((cred) => {
                    const phone = studentsById?.get?.(cred.student_id)?.phone ?? null;
                    const waLink = buildWhatsAppLink(phone, fullMessageFor(cred));
                    const copied = copiedRowId === cred.student_id;
                    return (
                      <li
                        key={cred.student_id}
                        className="rounded-2xl border border-border bg-canvas/40 p-4"
                      >
                        <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
                          <div>
                            <p className="font-display text-sm font-semibold text-ink">
                              {cred.student_name}
                            </p>
                            {cred.class_grade && (
                              <span className="inline-flex items-center gap-1 mt-0.5 rounded-full bg-premium/10 px-2 py-0.5 text-[10px] font-semibold text-premium">
                                <GraduationCap className="h-3 w-3" />
                                Class {cred.class_grade}
                                {cred.class_name ? ` · ${cred.class_name}` : ''}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => copyOne(cred)}
                              className={cn(
                                'inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                                copied
                                  ? 'bg-premium/10 text-premium border border-premium/30'
                                  : 'border border-border bg-surface text-ink hover:bg-ink/5',
                              )}
                            >
                              {copied ? <Check className="h-3.5 w-3.5" /> : <KeyRound className="h-3.5 w-3.5" />}
                              {copied ? 'Copied' : 'Copy key'}
                            </button>
                            {waLink && (
                              <a
                                href={waLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg bg-premium px-2.5 py-1.5 text-xs font-display font-semibold text-white shadow-soft hover:opacity-90 transition-all"
                              >
                                <MessageSquare className="h-3.5 w-3.5" />
                                WhatsApp
                              </a>
                            )}
                          </div>
                        </div>

                        <div className="rounded-lg bg-white border border-border px-3 py-2">
                          <p className="font-mono text-base font-bold tracking-[0.15em] text-ink select-all">
                            {formatKey(cred.key)}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer actions */}
            <div className="px-6 py-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={copyAll}
                disabled={credentials.length === 0}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors',
                  copiedAll
                    ? 'bg-accent/10 text-accent border border-accent/30'
                    : 'border border-border bg-surface text-ink hover:bg-ink/5',
                  credentials.length === 0 && 'opacity-50 cursor-not-allowed',
                )}
              >
                {copiedAll ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedAll ? 'Roster copied' : 'Copy all as roster'}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-premium px-4 py-2 text-sm font-display font-semibold text-white shadow-soft hover:opacity-90 transition-all"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
