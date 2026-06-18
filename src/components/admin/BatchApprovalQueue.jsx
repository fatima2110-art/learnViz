import { useCallback, useEffect, useState } from 'react';
import {
  Check, X, Building2, Users, ChevronDown, ChevronRight, ExternalLink,
  Receipt, ImageOff, Clock, GraduationCap, Mail, AlertTriangle, UserCheck,
} from 'lucide-react';
import { toast } from '@/store/toastStore';
import {
  listPendingBatches,
  listBatchStudentsForAdmin,
  getPaymentProofSignedUrl,
  approveBatch,
  rejectBatch,
} from '@/lib/queries/adminApproval';
import { cn } from '@/lib/cn';

// BatchApprovalQueue
// ──────────────────
// super_admin queue for academy ENROLLMENT BATCHES (one payment screenshot, one
// approval decision, N students). Sits alongside the individual-student queue.
// Approve → approve_batch RPC: every student goes active and all keys mint at
// once. Reject → reject_batch RPC with a reason. Strings hardcoded (t() gotcha).
export default function BatchApprovalQueue() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [rejectFor, setRejectFor] = useState(null);

  const fetchBatches = useCallback(async () => {
    setLoading(true);
    const { data, error } = await listPendingBatches();
    if (error) {
      toast.error('Could not load enrollment batches.');
      setBatches([]);
    } else {
      setBatches(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  async function handleApprove(batch) {
    setBusyId(batch.id);
    const { data, error } = await approveBatch(batch.id);
    setBusyId(null);
    if (error) {
      toast.error(error.message || 'Could not approve the batch.');
      return;
    }
    const n = Array.isArray(data) ? data.length : batch.student_count;
    toast.success(`${batch.academy?.name ?? 'Batch'} approved · ${n} key${n === 1 ? '' : 's'} issued`);
    await fetchBatches();
  }

  async function handleRejectConfirm(reason) {
    const batch = rejectFor;
    if (!batch) return;
    setBusyId(batch.id);
    const { error } = await rejectBatch(batch.id, reason);
    setBusyId(null);
    setRejectFor(null);
    if (error) {
      toast.error(error.message || 'Could not reject the batch.');
      return;
    }
    toast.success(`${batch.academy?.name ?? 'Batch'} rejected`);
    await fetchBatches();
  }

  if (loading) return <SkeletonList />;
  if (!batches.length) return <EmptyState />;

  return (
    <>
      <ul className="divide-y divide-border">
        {batches.map((b) => (
          <BatchRow
            key={b.id}
            batch={b}
            busy={busyId === b.id}
            onApprove={() => handleApprove(b)}
            onReject={() => setRejectFor(b)}
          />
        ))}
      </ul>

      <RejectReasonModal
        batch={rejectFor}
        busy={rejectFor ? busyId === rejectFor.id : false}
        onClose={() => setRejectFor(null)}
        onConfirm={handleRejectConfirm}
      />
    </>
  );
}

function BatchRow({ batch, busy, onApprove, onReject }) {
  const [open, setOpen] = useState(false);
  const [students, setStudents] = useState(null);
  const [loadingStudents, setLoadingStudents] = useState(false);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && students === null) {
      setLoadingStudents(true);
      const { data } = await listBatchStudentsForAdmin(batch.id);
      setStudents(data);
      setLoadingStudents(false);
    }
  }

  return (
    <li className="px-5 py-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <ScreenshotPreview path={batch.payment_proof_path} />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 rounded-full bg-subject-cs/10 px-2 py-0.5 text-[10px] font-semibold text-subject-cs">
              <Building2 className="h-3 w-3" />
              Academy batch
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-premium/10 px-2 py-0.5 text-[10px] font-semibold text-premium">
              <Users className="h-3 w-3" />
              {batch.student_count} student{batch.student_count === 1 ? '' : 's'}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
              <Clock className="h-3 w-3" /> {fmtDate(batch.created_at)}
            </span>
          </div>

          <p className="mt-1.5 font-display text-sm font-semibold text-ink truncate">
            {batch.academy?.name ?? 'Unknown academy'}
          </p>

          {/* Expandable student list */}
          <button
            type="button"
            onClick={toggle}
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
          >
            {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            {open ? 'Hide students' : 'View students'}
          </button>

          {open && (
            <div className="mt-2 rounded-xl border border-border bg-canvas/60 p-3">
              {loadingStudents ? (
                <p className="text-xs text-ink-muted">Loading students…</p>
              ) : !students?.length ? (
                <p className="text-xs text-ink-muted">No students linked to this batch.</p>
              ) : (
                <ul className="space-y-1.5">
                  {students.map((s) => (
                    <li key={s.id} className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink">
                      <span className="font-medium">{s.full_name ?? '—'}</span>
                      {s.academy_class && (
                        <span className="inline-flex items-center gap-1 text-ink-muted">
                          <GraduationCap className="h-3 w-3" />
                          Class {s.academy_class.grade}{s.academy_class.name ? ` · ${s.academy_class.name}` : ''}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-ink-muted">
                        <Mail className="h-3 w-3" /> {s.email}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="mt-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={onApprove}
              disabled={busy}
              className={cn(
                'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-display font-semibold',
                'bg-premium text-white shadow-soft hover:opacity-90 transition-all',
                'disabled:opacity-60 disabled:cursor-not-allowed',
              )}
            >
              <Check className="h-3.5 w-3.5" />
              Approve batch
            </button>
            <button
              type="button"
              onClick={onReject}
              disabled={busy}
              className={cn(
                'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-display font-semibold',
                'border border-border text-ink hover:bg-accent-warm/10 hover:text-accent-warm hover:border-accent-warm/40 transition-colors',
                'disabled:opacity-60 disabled:cursor-not-allowed',
              )}
            >
              <X className="h-3.5 w-3.5" />
              Reject
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

function ScreenshotPreview({ path }) {
  const [state, setState] = useState('loading');
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let cancelled = false;
    if (!path) {
      setState('none');
      return undefined;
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
    return () => { cancelled = true; };
  }, [path]);

  const frame = 'relative h-28 w-full sm:w-40 shrink-0 overflow-hidden rounded-xl border border-border bg-canvas';

  if (state === 'none' || state === 'error') {
    return (
      <div className={cn(frame, 'flex flex-col items-center justify-center gap-1 text-ink-muted')}>
        <ImageOff className="h-5 w-5" />
        <span className="px-2 text-center text-[10px] leading-tight">
          {state === 'none' ? 'No screenshot' : 'Could not load'}
        </span>
      </div>
    );
  }
  if (state === 'loading') {
    return (
      <div className={cn(frame, 'flex items-center justify-center text-ink-muted animate-pulse')}>
        <Receipt className="h-5 w-5" />
      </div>
    );
  }
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={cn(frame, 'group block')} title="View payment">
      <img src={url} alt="Payment proof" className="h-full w-full object-cover" />
      <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-ink/55 py-1 text-[10px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
        <ExternalLink className="h-3 w-3" />
        View payment
      </span>
    </a>
  );
}

function RejectReasonModal({ batch, busy, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setReason('');
    setError('');
  }, [batch?.id]);

  if (!batch) return null;

  function submit(e) {
    e.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) {
      setError('Please give a reason.');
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
      <form onSubmit={submit} className="relative w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-lift">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-warm/10 text-accent-warm">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-ink">Reject this batch?</h3>
            <p className="mt-1 text-xs text-ink-muted leading-relaxed">
              All {batch.student_count} student{batch.student_count === 1 ? '' : 's'} in this batch will be
              rejected. No secret keys will be issued.
            </p>
          </div>
        </div>

        <label htmlFor="batch-reject-reason" className="mt-4 block text-sm font-medium text-ink mb-1.5">
          Reason
        </label>
        <textarea
          id="batch-reject-reason"
          rows={3}
          autoFocus
          value={reason}
          onChange={(e) => { setReason(e.target.value); if (error) setError(''); }}
          placeholder="e.g. Payment screenshot is unclear or amount doesn't match."
          disabled={busy}
          className={cn(
            'w-full resize-none rounded-xl border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/60',
            'focus:outline-none focus:ring-2 focus:ring-accent-warm/40 focus:border-accent-warm transition-colors',
            error ? 'border-accent-warm' : 'border-border',
          )}
        />
        {error && <p className="mt-1 text-xs text-accent-warm">{error}</p>}

        <div className="mt-5 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} disabled={busy} className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-muted hover:bg-ink/5 transition-colors disabled:opacity-60">
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-display font-semibold text-white',
              'bg-accent-warm shadow-soft hover:opacity-90 transition-all disabled:opacity-60 disabled:cursor-not-allowed',
            )}
          >
            {busy ? <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> : <X className="h-3.5 w-3.5" />}
            Reject batch
          </button>
        </div>
      </form>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 px-6 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-premium/10 text-premium">
        <UserCheck className="h-5 w-5" />
      </span>
      <p className="font-display text-sm font-semibold text-ink">No pending batches</p>
      <p className="text-xs text-ink-muted max-w-xs">Academy enrollment batches awaiting approval will appear here.</p>
    </div>
  );
}

function SkeletonList() {
  return (
    <ul className="divide-y divide-border">
      {Array.from({ length: 2 }).map((_, i) => (
        <li key={i} className="px-5 py-4">
          <div className="flex gap-4">
            <div className="h-28 w-40 shrink-0 rounded-xl bg-border/60 animate-pulse" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-3 w-40 bg-border/70 rounded animate-pulse" />
              <div className="h-2 w-60 bg-border/50 rounded animate-pulse" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
}
