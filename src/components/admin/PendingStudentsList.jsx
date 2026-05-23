import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, X, Mail, Phone, MapPin, GraduationCap, Clock, UserCheck } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import {
  listPendingStudents,
  approveStudent,
  approveStudentsBulk,
  rejectStudent,
} from '@/lib/queries/adminApproval';
import RejectStudentModal from '@/components/admin/RejectStudentModal';
import { cn } from '@/lib/cn';

// PendingStudentsList
// ───────────────────
// Single source of truth for the queue UI. The `limit` prop lets the dashboard
// preview show 10 rows while /admin/pending-students renders the full queue.
// `showBulkActions` toggles the bulk-approve affordance — off on the preview
// so the dashboard tile doesn't become a control center.
export default function PendingStudentsList({
  limit = null,
  showBulkActions = true,
  showHeader = true,
}) {
  const adminId = useAuthStore((s) => s.user?.id);
  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(() => new Set());
  const [busyIds, setBusyIds]   = useState(() => new Set());
  const [rejectFor, setRejectFor] = useState(null); // student row or null

  const fetchRows = useCallback(async () => {
    setLoading(true);
    const { data, error } = await listPendingStudents({ limit });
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

  const allSelected = rows.length > 0 && selected.size === rows.length;
  const someSelected = selected.size > 0 && !allSelected;

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.id)));
  }

  function toggleOne(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function markBusy(id, on) {
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  async function handleApprove(student) {
    markBusy(student.id, true);
    const { error } = await approveStudent(student.id, adminId);
    markBusy(student.id, false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${student.full_name ?? 'Student'} approved`);
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(student.id);
      return next;
    });
    // Drop the row locally so the list doesn't have to wait for a refetch
    setRows((prev) => prev.filter((r) => r.id !== student.id));
  }

  async function handleBulkApprove() {
    const ids = Array.from(selected);
    if (!ids.length) return;
    const { error, count } = await approveStudentsBulk(ids, adminId);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${count} student${count === 1 ? '' : 's'} approved`);
    setSelected(new Set());
    setRows((prev) => prev.filter((r) => !ids.includes(r.id)));
  }

  async function handleRejectConfirm(reason) {
    if (!rejectFor) return;
    const target = rejectFor;
    markBusy(target.id, true);
    const { error } = await rejectStudent(target.id, reason);
    markBusy(target.id, false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${target.full_name ?? 'Student'} rejected`);
    setRows((prev) => prev.filter((r) => r.id !== target.id));
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(target.id);
      return next;
    });
    setRejectFor(null);
  }

  // ── Render ────────────────────────────────────────────────────────────────

  if (loading) return <SkeletonList />;
  if (!rows.length) return <EmptyState />;

  return (
    <>
      {showHeader && showBulkActions && (
        <BulkActionsBar
          total={rows.length}
          selectedCount={selected.size}
          allSelected={allSelected}
          someSelected={someSelected}
          onToggleAll={toggleAll}
          onApprove={handleBulkApprove}
        />
      )}

      <ul className="divide-y divide-border">
        {rows.map((s) => (
          <li key={s.id} className="px-5 py-4 first:pt-5 last:pb-5">
            <div className="flex items-start gap-3">
              {showBulkActions && (
                <input
                  type="checkbox"
                  checked={selected.has(s.id)}
                  onChange={() => toggleOne(s.id)}
                  className="mt-1.5 h-4 w-4 rounded border-border accent-accent"
                  aria-label={`Select ${s.full_name ?? s.email}`}
                />
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <p className="font-display text-sm font-semibold text-ink truncate">
                    {s.full_name ?? '—'}
                  </p>
                  {typeof s.grade === 'number' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-semibold text-accent">
                      <GraduationCap className="h-3 w-3" />
                      Class {s.grade}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                    <Clock className="h-3 w-3" />
                    {fmtDate(s.created_at)}
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" /> {s.email}
                  </span>
                  {s.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" /> {s.phone}
                    </span>
                  )}
                  {s.city && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {s.city}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleApprove(s)}
                  disabled={busyIds.has(s.id)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-display font-semibold',
                    'bg-premium text-white shadow-soft hover:opacity-90 transition-all',
                    'disabled:opacity-60 disabled:cursor-not-allowed',
                  )}
                >
                  <Check className="h-3.5 w-3.5" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => setRejectFor(s)}
                  disabled={busyIds.has(s.id)}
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
          </li>
        ))}
      </ul>

      <RejectStudentModal
        open={!!rejectFor}
        student={rejectFor}
        onClose={() => setRejectFor(null)}
        onConfirm={handleRejectConfirm}
      />
    </>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

function BulkActionsBar({ total, selectedCount, allSelected, someSelected, onToggleAll, onApprove }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-border bg-canvas/60">
      <label className="inline-flex items-center gap-2 text-sm text-ink">
        <input
          type="checkbox"
          checked={allSelected}
          ref={(el) => { if (el) el.indeterminate = someSelected; }}
          onChange={onToggleAll}
          className="h-4 w-4 rounded border-border accent-accent"
        />
        <span className="font-medium">
          {selectedCount > 0 ? `${selectedCount} selected` : `${total} pending`}
        </span>
      </label>

      <button
        type="button"
        onClick={onApprove}
        disabled={selectedCount === 0}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-display font-semibold',
          'bg-premium text-white shadow-soft hover:opacity-90 transition-all',
          'disabled:opacity-50 disabled:cursor-not-allowed',
        )}
      >
        <Check className="h-3.5 w-3.5" />
        Approve selected
      </button>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 px-6 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-premium/10 text-premium">
        <UserCheck className="h-5 w-5" />
      </span>
      <p className="font-display text-sm font-semibold text-ink">Queue clear</p>
      <p className="text-xs text-ink-muted max-w-xs">
        No students are waiting for approval. New applications will show up here.
      </p>
    </div>
  );
}

function SkeletonList() {
  return (
    <ul className="divide-y divide-border">
      {Array.from({ length: 3 }).map((_, i) => (
        <li key={i} className="px-5 py-4 animate-pulse">
          <div className="h-3 w-40 bg-border/70 rounded mb-2" />
          <div className="h-2 w-60 bg-border/50 rounded" />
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
