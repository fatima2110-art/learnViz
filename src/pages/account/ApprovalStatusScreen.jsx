import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, ShieldOff, Mail, LogOut, RefreshCw, ImageUp, X, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { supabase } from '@/lib/supabase';
import { getPostLoginRedirect } from '@/lib/auth';
import { Logo } from '@/components/Logo';
import { useLanguage } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/cn';

const POLL_MS = 60_000;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

// ApprovalStatusScreen — route /approval-status
// Reads the unified payment-approval gate (profile.approval_status):
//   • 'active'          → redirect to the role's dashboard (handled on mount)
//   • 'rejected'        → show reason + a re-upload control to resubmit
//   • 'pending_payment' → "under review" screen
export default function ApprovalStatusScreen() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const user           = useAuthStore((s) => s.user);
  const profile        = useAuthStore((s) => s.profile);
  const academy        = useAuthStore((s) => s.academy);
  const refreshSession = useAuthStore((s) => s.refreshSession);
  const signOut        = useAuthStore((s) => s.signOut);

  const approvalStatus = profile?.approval_status ?? 'pending_payment';
  const rejected       = approvalStatus === 'rejected';

  const [refreshing, setRefreshing] = useState(false);
  const pollRef = useRef(null);

  // Requirement 3: once approved, leave immediately for the right dashboard.
  useEffect(() => {
    if (profile && approvalStatus === 'active') {
      navigate(getPostLoginRedirect(profile, academy), { replace: true });
    }
  }, [profile, approvalStatus, academy, navigate]);

  // Poll so an approval/rejection elsewhere reflects without a manual refresh.
  useEffect(() => {
    async function check() {
      setRefreshing(true);
      await refreshSession();
      setRefreshing(false);
    }
    pollRef.current = setInterval(check, POLL_MS);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function manualRefresh() {
    if (refreshing) return;
    setRefreshing(true);
    await refreshSession();
    setRefreshing(false);
  }

  async function handleSignOut() {
    if (pollRef.current) clearInterval(pollRef.current);
    await signOut();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center px-6 py-16">
      <motion.div variants={container} initial="hidden" animate="visible" className="w-full max-w-md">
        <motion.div variants={item} className="flex justify-center mb-10">
          <Logo variant="full" size="lg" />
        </motion.div>

        {rejected ? (
          <RejectedBlock
            t={t}
            userId={user?.id}
            profile={profile}
            reason={profile?.rejection_reason}
            refreshSession={refreshSession}
          />
        ) : (
          <PendingBlock t={t} />
        )}

        <motion.div variants={item} className="mt-8 space-y-3">
          {!rejected && (
            <button
              type="button"
              onClick={manualRefresh}
              disabled={refreshing}
              className={cn(
                'flex items-center justify-center gap-2 w-full rounded-xl border border-border bg-surface px-5 py-3',
                'text-sm font-medium text-ink shadow-soft hover:shadow-lift hover:border-accent/40 transition-all duration-200',
                'disabled:opacity-60 disabled:cursor-not-allowed',
              )}
            >
              <RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} />
              {refreshing ? t('approval.checking') : t('approval.checkStatus')}
            </button>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center justify-center gap-2 w-full rounded-xl border border-border bg-surface px-5 py-3 text-sm font-medium text-ink-muted shadow-soft hover:shadow-lift hover:text-ink transition-all duration-200"
          >
            <LogOut className="h-4 w-4" />
            {t('approval.signOut')}
          </button>
        </motion.div>

        <motion.p variants={item} className="mt-8 text-center text-xs text-ink-muted">
          © {new Date().getFullYear()} Code Nexus Ltd. · PTB Visual Learning
        </motion.p>
      </motion.div>
    </div>
  );
}

// ── Pending ───────────────────────────────────────────────────────────────────

function PendingBlock({ t }) {
  return (
    <>
      <motion.div variants={item} className="flex justify-center mb-6">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-accent/10">
          <Clock className="h-7 w-7 text-accent" aria-hidden="true" />
        </span>
      </motion.div>

      <motion.h1
        variants={item}
        className="text-center font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink"
      >
        {t('approval.pendingTitle')}
      </motion.h1>

      <motion.p variants={item} className="mt-3 text-center text-sm text-ink-muted leading-relaxed">
        {t('approval.pendingBody')}
      </motion.p>

      <motion.div
        variants={item}
        className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-border bg-surface px-4 py-3"
      >
        <Mail className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
        <span className="text-sm text-ink-muted leading-snug">{t('approval.notifyEmail')}</span>
      </motion.div>
    </>
  );
}

// ── Rejected + re-upload ──────────────────────────────────────────────────────

function RejectedBlock({ t, userId, profile, reason, refreshSession }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function onPick(picked) {
    setError('');
    if (!picked) {
      setFile(null);
      setPreview(null);
      return;
    }
    if (!ACCEPTED_TYPES.includes(picked.type)) {
      setError(t('approval.errType'));
      return;
    }
    if (picked.size > MAX_FILE_BYTES) {
      setError(t('approval.errSize'));
      return;
    }
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  }

  function clearFile() {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
  }

  async function handleResubmit() {
    if (!file) {
      setError(t('approval.errNoFile'));
      return;
    }
    if (!userId) return;

    setSubmitting(true);
    setError('');

    // 1) Upload the NEW proof under {uid}/ (required by the bucket's INSERT policy).
    const ext = (file.name?.split('.').pop() || 'png').toLowerCase();
    const path = `${userId}/payment-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from('payment-proofs')
      .upload(path, file, { upsert: false, contentType: file.type || undefined });
    if (upErr) {
      setSubmitting(false);
      setError(`${t('approval.resubmitError')} (${upErr.message})`);
      return;
    }

    // 2) Point the user row at the new proof, reset the gate, clear the reason.
    const { error: updErr } = await supabase
      .from('users')
      .update({
        payment_screenshot_path: path,
        approval_status: 'pending_payment',
        rejection_reason: null,
      })
      .eq('id', userId);
    if (updErr) {
      try { await supabase.storage.from('payment-proofs').remove([path]); } catch { /* best-effort */ }
      setSubmitting(false);
      setError(`${t('approval.resubmitError')} (${updErr.message})`);
      return;
    }

    // 3) Academy owners are reviewed on their academy row — keep it in sync.
    if (profile?.role === 'academy_owner' && profile?.academy_id) {
      try {
        await supabase
          .from('academies')
          .update({
            payment_screenshot_path: path,
            approval_status: 'pending_payment',
            rejection_reason: null,
          })
          .eq('id', profile.academy_id);
      } catch {
        /* best-effort — the user-row gate is the source of truth for this screen */
      }
    }

    // Re-hydrate so approval_status flips to pending_payment and the screen
    // swaps to the "under review" state automatically.
    await refreshSession();
    setSubmitting(false);
    toast.success(t('approval.resubmitSuccess'));
  }

  return (
    <>
      <motion.div variants={item} className="flex justify-center mb-6">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-accent-warm/10">
          <ShieldOff className="h-7 w-7 text-accent-warm" aria-hidden="true" />
        </span>
      </motion.div>

      <motion.h1
        variants={item}
        className="text-center font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink"
      >
        {t('approval.rejectedTitle')}
      </motion.h1>

      <motion.p variants={item} className="mt-3 text-center text-sm text-ink-muted leading-relaxed">
        {t('approval.rejectedBody')}
      </motion.p>

      {reason && (
        <motion.div
          variants={item}
          className="mt-5 rounded-2xl border border-accent-warm/25 bg-accent-warm/6 px-5 py-4 text-left"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-warm mb-1">
            {t('approval.reasonLabel')}
          </p>
          <p className="text-sm text-ink">{reason}</p>
        </motion.div>
      )}

      {/* Re-upload control */}
      <motion.div variants={item} className="mt-5">
        <label htmlFor="reupload" className="block text-sm font-medium text-ink mb-1.5">
          {t('approval.reuploadLabel')}
        </label>

        {preview ? (
          <div
            className={cn(
              'relative overflow-hidden rounded-xl border bg-surface',
              error ? 'border-accent-warm' : 'border-border',
            )}
          >
            <img src={preview} alt={file?.name || ''} className="max-h-52 w-full object-contain bg-canvas" />
            <div className="flex items-center justify-between gap-2 px-3 py-2 border-t border-border">
              <span className="truncate text-xs text-ink-muted">{file?.name}</span>
              <div className="flex items-center gap-2 shrink-0">
                <label htmlFor="reupload" className="cursor-pointer text-xs font-medium text-accent hover:underline">
                  {t('approval.reuploadReplace')}
                </label>
                <button
                  type="button"
                  onClick={clearFile}
                  aria-label="Remove"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-ink-muted hover:bg-ink/5 hover:text-ink transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <label
            htmlFor="reupload"
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-surface px-4 py-7 text-center transition-colors',
              'hover:border-accent/50 hover:bg-accent/[0.03]',
              error ? 'border-accent-warm' : 'border-border',
            )}
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <ImageUp className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-sm font-semibold text-ink">{t('approval.reuploadChoose')}</span>
            <span className="text-xs text-ink-muted">{t('approval.reuploadHint')}</span>
          </label>
        )}

        <input
          id="reupload"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(e) => onPick(e.target.files?.[0] ?? null)}
        />

        {error && <p className="mt-2 text-xs text-accent-warm">{error}</p>}

        <button
          type="button"
          onClick={handleResubmit}
          disabled={submitting || !file}
          className={cn(
            'mt-4 w-full flex items-center justify-center gap-2 rounded-xl px-5 py-3',
            'bg-accent font-display text-sm font-semibold text-white tracking-tight',
            'shadow-soft hover:shadow-lift transition-all duration-200',
            'disabled:opacity-60 disabled:cursor-not-allowed',
          )}
        >
          {submitting ? (
            <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
          ) : (
            <>
              {t('approval.resubmit')} <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </motion.div>
    </>
  );
}
