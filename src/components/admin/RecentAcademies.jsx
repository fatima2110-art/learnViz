import { useCallback, useEffect, useState } from 'react';
import { Building2, MapPin, ShieldOff, RotateCcw, Clock, User } from 'lucide-react';
import { toast } from '@/store/toastStore';
import {
  listRecentAcademies,
  suspendAcademy,
  reactivateAcademy,
} from '@/lib/queries/adminApproval';
import SuspendAcademyModal from '@/components/admin/SuspendAcademyModal';
import { cn } from '@/lib/cn';

// RecentAcademies
// ───────────────
// Read-only-ish list of academies, newest first. Suspend / reactivate are the
// only mutations exposed here — full edit lives on a future Academies page.
export default function RecentAcademies({ limit = 10, approvalStatus = null }) {
  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyIds, setBusyIds] = useState(() => new Set());
  const [suspendFor, setSuspendFor] = useState(null);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    const { data, error } = await listRecentAcademies({ limit });
    if (error) {
      toast.error(error.message);
      setRows([]);
    } else {
      setRows(data);
    }
    setLoading(false);
  }, [limit]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  function markBusy(id, on) {
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  async function handleSuspendConfirm(reason) {
    if (!suspendFor) return;
    const target = suspendFor;
    markBusy(target.id, true);
    const { error } = await suspendAcademy(target.id, reason);
    markBusy(target.id, false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${target.name} suspended`);
    setRows((prev) =>
      prev.map((r) =>
        r.id === target.id
          ? { ...r, status: 'suspended', suspension_reason: reason, suspended_at: new Date().toISOString() }
          : r,
      ),
    );
    setSuspendFor(null);
  }

  async function handleReactivate(academy) {
    markBusy(academy.id, true);
    const { error } = await reactivateAcademy(academy.id);
    markBusy(academy.id, false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${academy.name} reactivated`);
    setRows((prev) =>
      prev.map((r) =>
        r.id === academy.id
          ? { ...r, status: 'active', suspension_reason: null, suspended_at: null }
          : r,
      ),
    );
  }

  if (loading) return <SkeletonList />;

  // On the Academies page we partition by the OWNER user's approval_status
  // (the canonical column — academies link to users via owner_user_id). On the
  // dashboard (no approvalStatus prop) the full list is shown unchanged.
  const visibleRows = approvalStatus
    ? rows.filter((a) => a.owner?.approval_status === approvalStatus)
    : rows;

  if (!visibleRows.length) return <EmptyState />;

  return (
    <>
      <ul className="divide-y divide-border">
        {visibleRows.map((a) => (
          <li key={a.id} className="px-5 py-4 first:pt-5 last:pb-5">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <Building2 className="h-4 w-4" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <p className="font-display text-sm font-semibold text-ink truncate">
                    {a.name}
                  </p>
                  <StatusPill status={a.status} />
                  <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                    <Clock className="h-3 w-3" />
                    {fmtDate(a.created_at)}
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
                  {a.owner?.full_name && (
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5" />
                      {a.owner.full_name}
                    </span>
                  )}
                  {a.city && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {a.city}
                    </span>
                  )}
                </div>

                {a.status === 'suspended' && a.suspension_reason && (
                  <p className="mt-1.5 text-xs text-accent-warm/90 italic">
                    Reason: {a.suspension_reason}
                  </p>
                )}

                {approvalStatus === 'rejected' && (
                  <p className="mt-1.5 text-xs text-accent-warm/90 italic">
                    Rejected — {a.owner?.rejection_reason?.trim() || 'No reason provided'}
                  </p>
                )}
              </div>

              <div className="shrink-0">
                {a.status === 'suspended' ? (
                  <button
                    type="button"
                    onClick={() => handleReactivate(a)}
                    disabled={busyIds.has(a.id)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-display font-semibold',
                      'bg-premium text-white shadow-soft hover:opacity-90 transition-all',
                      'disabled:opacity-60 disabled:cursor-not-allowed',
                    )}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reactivate
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSuspendFor(a)}
                    disabled={busyIds.has(a.id)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-display font-semibold',
                      'border border-border text-ink hover:bg-accent-warm/10 hover:text-accent-warm hover:border-accent-warm/40 transition-colors',
                      'disabled:opacity-60 disabled:cursor-not-allowed',
                    )}
                  >
                    <ShieldOff className="h-3.5 w-3.5" />
                    Suspend
                  </button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <SuspendAcademyModal
        open={!!suspendFor}
        academy={suspendFor}
        onClose={() => setSuspendFor(null)}
        onConfirm={handleSuspendConfirm}
      />
    </>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

function StatusPill({ status }) {
  const isSuspended = status === 'suspended';
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
        isSuspended
          ? 'bg-accent-warm/12 text-accent-warm'
          : 'bg-premium/10 text-premium',
      )}
    >
      {isSuspended ? 'Suspended' : 'Active'}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 px-6 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accent">
        <Building2 className="h-5 w-5" />
      </span>
      <p className="font-display text-sm font-semibold text-ink">No academies yet</p>
      <p className="text-xs text-ink-muted max-w-xs">
        Academies that register via /signup/academy will appear here.
      </p>
    </div>
  );
}

function SkeletonList() {
  return (
    <ul className="divide-y divide-border">
      {Array.from({ length: 3 }).map((_, i) => (
        <li key={i} className="px-5 py-4 animate-pulse">
          <div className="h-3 w-44 bg-border/70 rounded mb-2" />
          <div className="h-2 w-56 bg-border/50 rounded" />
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
