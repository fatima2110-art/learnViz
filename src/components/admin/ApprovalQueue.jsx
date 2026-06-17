import { useCallback, useEffect, useState } from 'react';
import {
  Check, X, Mail, Phone, MapPin, GraduationCap, Building2, User,
  Clock, UserCheck, ExternalLink, Receipt, ImageOff, AlertTriangle,
} from 'lucide-react';
import { toast } from '@/store/toastStore';
import {
  listPendingPaymentAcademies,
  listPendingPaymentStudents,
  getPaymentProofSignedUrl,
  approveAccount,
  rejectAccount,
} from '@/lib/queries/adminApproval';
import { useLanguage } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/cn';

// ApprovalQueue
// ─────────────
// Unified super_admin queue for the payment gate (approval_status='pending_payment').
// Lists both institutes (academies) and individual students, each clearly typed,
// with an inline payment-screenshot preview rendered from a short-lived SIGNED
// URL (the payment-proofs bucket is private — never a public URL).
//
// Approve / Reject call the optional onApprove(row) / onReject(row) props. Those
// are stubbed for now; the actual moderation mutations are wired in the next step.
// filter: 'all' | 'academy' | 'student' — which account types this queue shows.
export default function ApprovalQueue({ filter = 'all' }) {
  const { t } = useLanguage();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyIds, setBusyIds] = useState(() => new Set());
  const [rejectFor, setRejectFor] = useState(null); // row being rejected, or null

  const fetchRows = useCallback(async () => {
    setLoading(true);
    const [academies, students] = await Promise.all([
      filter === 'student' ? Promise.resolve({ data: [], error: null }) : listPendingPaymentAcademies(),
      filter === 'academy' ? Promise.resolve({ data: [], error: null }) : listPendingPaymentStudents(),
    ]);

    const err = academies.error || students.error;
    if (err) {
      toast.error(t('approvalQueue.errorLoading'));
      setRows([]);
      setLoading(false);
      return;
    }

    const academyRows = academies.data.map((a) => ({
      key: `academy-${a.id}`,
      id: a.id,
      // The account actioned by the RPC is the OWNER's user row; the RPC then
      // propagates to this academy. owner_user_id is NOT NULL in the schema.
      userId: a.owner?.id ?? null,
      type: 'academy',
      title: a.name,
      ownerName: a.owner?.full_name ?? null,
      email: a.owner?.email ?? a.contact_email ?? null,
      grade: null,
      city: a.city ?? null,
      phone: a.contact_phone ?? null,
      createdAt: a.created_at,
      screenshotPath: a.payment_screenshot_path ?? null,
    }));

    const studentRows = students.data.map((s) => ({
      key: `student-${s.id}`,
      id: s.id,
      userId: s.id,
      type: 'student',
      title: s.full_name,
      ownerName: null,
      email: s.email,
      grade: typeof s.grade === 'number' ? s.grade : null,
      city: s.city ?? null,
      phone: s.phone ?? null,
      createdAt: s.created_at,
      screenshotPath: s.payment_screenshot_path ?? null,
    }));

    const merged = [...academyRows, ...studentRows].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );
    setRows(merged);
    setLoading(false);
  }, [t, filter]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  function markBusy(key, on) {
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(key);
      else next.delete(key);
      return next;
    });
  }

  async function handleApprove(row) {
    if (!row.userId) {
      toast.error(t('approvalQueue.actionError'));
      return;
    }
    markBusy(row.key, true);
    const { error } = await approveAccount(row.userId);
    markBusy(row.key, false);

    if (error) {
      toast.error(error.message || t('approvalQueue.actionError'));
      return;
    }

    if (row.type === 'student') {
      // TODO: issue secret key here — generation logic provided separately.
      // (Only individual students get a secret key; institutes do not.)
    }

    // TODO: trigger email notification (Resend) — deferred.

    toast.success(`${row.title ?? ''} · ${t('approvalQueue.approved')}`.trim());
    await fetchRows();
  }

  // Reject is a two-step action: open the reason modal, then run the RPC.
  async function handleRejectConfirm(reason) {
    const row = rejectFor;
    if (!row?.userId) {
      setRejectFor(null);
      return;
    }
    markBusy(row.key, true);
    const { error } = await rejectAccount(row.userId, reason);
    markBusy(row.key, false);
    setRejectFor(null);

    if (error) {
      toast.error(error.message || t('approvalQueue.actionError'));
      return;
    }

    // TODO: trigger email notification (Resend) — deferred.

    toast.success(`${row.title ?? ''} · ${t('approvalQueue.rejected')}`.trim());
    await fetchRows();
  }

  if (loading) return <SkeletonList />;
  if (!rows.length) return <EmptyState t={t} />;

  return (
    <>
    <ul className="divide-y divide-border">
      {rows.map((row) => (
        <li key={row.key} className="px-5 py-4 first:pt-5 last:pb-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            {/* Screenshot preview */}
            <ScreenshotPreview t={t} path={row.screenshotPath} />

            {/* Details */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <TypeBadge t={t} type={row.type} />
                <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                  <Clock className="h-3 w-3" />
                  {t('approvalQueue.signedUp')} · {fmtDate(row.createdAt)}
                </span>
              </div>

              <p className="mt-1.5 font-display text-sm font-semibold text-ink truncate">
                {row.title ?? '—'}
                {row.grade != null && (
                  <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-semibold text-accent align-middle">
                    <GraduationCap className="h-3 w-3" />
                    {t('approvalQueue.grade')} {row.grade}
                  </span>
                )}
              </p>

              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
                {row.ownerName && (
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3.5 w-3.5" /> {t('approvalQueue.owner')}: {row.ownerName}
                  </span>
                )}
                {row.email && (
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" /> {row.email}
                  </span>
                )}
                {row.phone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" /> {row.phone}
                  </span>
                )}
                {row.city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {row.city}
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="mt-3 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleApprove(row)}
                  disabled={busyIds.has(row.key)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-display font-semibold',
                    'bg-premium text-white shadow-soft hover:opacity-90 transition-all',
                    'disabled:opacity-60 disabled:cursor-not-allowed',
                  )}
                >
                  <Check className="h-3.5 w-3.5" />
                  {t('approvalQueue.approve')}
                </button>
                <button
                  type="button"
                  onClick={() => setRejectFor(row)}
                  disabled={busyIds.has(row.key)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-display font-semibold',
                    'border border-border text-ink hover:bg-accent-warm/10 hover:text-accent-warm hover:border-accent-warm/40 transition-colors',
                    'disabled:opacity-60 disabled:cursor-not-allowed',
                  )}
                >
                  <X className="h-3.5 w-3.5" />
                  {t('approvalQueue.reject')}
                </button>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>

      <RejectReasonModal
        t={t}
        row={rejectFor}
        busy={rejectFor ? busyIds.has(rejectFor.key) : false}
        onClose={() => setRejectFor(null)}
        onConfirm={handleRejectConfirm}
      />
    </>
  );
}

// ── Reject reason modal ───────────────────────────────────────────────────────

function RejectReasonModal({ t, row, busy, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  // Reset fields whenever a different row opens the modal.
  useEffect(() => {
    setReason('');
    setError('');
  }, [row?.key]);

  if (!row) return null;

  function submit(e) {
    e.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError(t('approvalQueue.rejectRequired'));
      return;
    }
    onConfirm(trimmed);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
      onClick={(e) => e.target === e.currentTarget && !busy && onClose()}
    >
      <div className="absolute inset-0 bg-ink/40" aria-hidden="true" />
      <form
        onSubmit={submit}
        className="relative w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-lift"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-warm/10 text-accent-warm">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-ink">
              {t('approvalQueue.rejectTitle')}
            </h3>
            <p className="mt-1 text-xs text-ink-muted leading-relaxed">
              {t('approvalQueue.rejectDescription')}
            </p>
          </div>
        </div>

        <label htmlFor="reject-reason" className="mt-4 block text-sm font-medium text-ink mb-1.5">
          {t('approvalQueue.rejectLabel')}
        </label>
        <textarea
          id="reject-reason"
          rows={3}
          autoFocus
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            if (error) setError('');
          }}
          placeholder={t('approvalQueue.rejectPlaceholder')}
          disabled={busy}
          className={cn(
            'w-full resize-none rounded-xl border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60',
            'focus:outline-none focus:ring-2 focus:ring-accent-warm/40 focus:border-accent-warm transition-colors',
            error ? 'border-accent-warm' : 'border-border',
          )}
        />
        {error && <p className="mt-1 text-xs text-accent-warm">{error}</p>}

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-muted hover:bg-ink/5 transition-colors disabled:opacity-60"
          >
            {t('approvalQueue.cancel')}
          </button>
          <button
            type="submit"
            disabled={busy}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-display font-semibold text-white',
              'bg-accent-warm shadow-soft hover:opacity-90 transition-all',
              'disabled:opacity-60 disabled:cursor-not-allowed',
            )}
          >
            {busy ? (
              <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : (
              <>
                <X className="h-3.5 w-3.5" />
                {t('approvalQueue.rejectConfirm')}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

// ── Screenshot preview ────────────────────────────────────────────────────────
// Generates a short-lived signed URL on mount for the given object PATH.

function ScreenshotPreview({ t, path }) {
  const [state, setState] = useState('loading'); // 'loading' | 'ready' | 'error' | 'none'
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let cancelled = false;
    if (!path) {
      setState('none');
      return;
    }
    setState('loading');
    getPaymentProofSignedUrl(path).then(({ url: signed, error }) => {
      if (cancelled) return;
      if (error || !signed) {
        setState('error');
        return;
      }
      setUrl(signed);
      setState('ready');
    });
    return () => {
      cancelled = true;
    };
  }, [path]);

  const frame =
    'relative h-28 w-full sm:w-40 shrink-0 overflow-hidden rounded-xl border border-border bg-canvas';

  if (state === 'none') {
    return (
      <div className={cn(frame, 'flex flex-col items-center justify-center gap-1 text-ink-muted')}>
        <ImageOff className="h-5 w-5" aria-hidden="true" />
        <span className="px-2 text-center text-[10px] leading-tight">{t('approvalQueue.noScreenshot')}</span>
      </div>
    );
  }

  if (state === 'error') {
    return (
      <div className={cn(frame, 'flex flex-col items-center justify-center gap-1 text-accent-warm')}>
        <ImageOff className="h-5 w-5" aria-hidden="true" />
        <span className="px-2 text-center text-[10px] leading-tight">{t('approvalQueue.screenshotError')}</span>
      </div>
    );
  }

  if (state === 'loading') {
    return (
      <div className={cn(frame, 'flex items-center justify-center text-ink-muted animate-pulse')}>
        <Receipt className="h-5 w-5" aria-hidden="true" />
      </div>
    );
  }

  // ready
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(frame, 'group block')}
      title={t('approvalQueue.viewFull')}
    >
      <img src={url} alt={t('approvalQueue.viewFull')} className="h-full w-full object-cover" />
      <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-ink/55 py-1 text-[10px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
        <ExternalLink className="h-3 w-3" />
        {t('approvalQueue.viewFull')}
      </span>
    </a>
  );
}

// ── Type badge ────────────────────────────────────────────────────────────────

function TypeBadge({ t, type }) {
  if (type === 'academy') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-subject-cs/10 px-2 py-0.5 text-[10px] font-semibold text-subject-cs">
        <Building2 className="h-3 w-3" />
        {t('approvalQueue.typeInstitute')}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-premium/10 px-2 py-0.5 text-[10px] font-semibold text-premium">
      <GraduationCap className="h-3 w-3" />
      {t('approvalQueue.typeStudent')}
    </span>
  );
}

// ── States ────────────────────────────────────────────────────────────────────

function EmptyState({ t }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 px-6 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-premium/10 text-premium">
        <UserCheck className="h-5 w-5" />
      </span>
      <p className="font-display text-sm font-semibold text-ink">{t('approvalQueue.empty')}</p>
      <p className="text-xs text-ink-muted max-w-xs">{t('approvalQueue.emptyHint')}</p>
    </div>
  );
}

function SkeletonList() {
  return (
    <ul className="divide-y divide-border">
      {Array.from({ length: 3 }).map((_, i) => (
        <li key={i} className="px-5 py-4">
          <div className="flex gap-4">
            <div className="h-28 w-40 shrink-0 rounded-xl bg-border/60 animate-pulse" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-3 w-40 bg-border/70 rounded animate-pulse" />
              <div className="h-2 w-60 bg-border/50 rounded animate-pulse" />
              <div className="h-2 w-48 bg-border/50 rounded animate-pulse" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}
