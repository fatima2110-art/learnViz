import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Users, GraduationCap, Mail, Eye, EyeOff, Copy, Check, Clock, Filter, RefreshCw,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { listBatchStudents } from '@/lib/queries/academyBatch';
import { cn } from '@/lib/cn';

// MyStudentsPage
// ──────────────
// All students this academy enrolled (via batches), with their batch approval
// status and SECRET KEY. The key is masked behind a reveal toggle + Copy, and
// only appears once the student's batch is approved (approval_status='active').
// RLS scopes every read to the owner's own academy (migrations 003 / 015).

const STATUS_META = {
  active:          { label: 'Active',           cls: 'bg-premium/10 text-premium' },
  pending_payment: { label: 'Pending approval', cls: 'bg-accent-warm/10 text-accent-warm' },
  rejected:        { label: 'Rejected',         cls: 'bg-red-100 text-red-600' },
};

function formatKey(raw) {
  if (!raw) return null;
  return raw.replace(/(.{4})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4');
}

export default function MyStudentsPage() {
  const academy   = useAuthStore((s) => s.academy);
  const academyId = academy?.id ?? null;

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchRows = useCallback(async () => {
    if (!academyId) return;
    setLoading(true);
    const { data, error } = await listBatchStudents(academyId);
    if (error) {
      toast.error(error.message);
      setRows([]);
    } else {
      setRows(data);
    }
    setLoading(false);
  }, [academyId]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  const filtered = useMemo(
    () => (statusFilter === 'all' ? rows : rows.filter((r) => r.approval_status === statusFilter)),
    [rows, statusFilter],
  );

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3.5">
          <span
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white"
            style={{ background: 'linear-gradient(135deg, #0F766E, #14B8A6)' }}
          >
            <Users className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-[22px] font-bold tracking-tight text-ink">My Students</h1>
            <p className="text-[13px] text-ink-muted mt-0.5">
              Students you enrolled in {academy?.name ?? 'your academy'} and their secret keys.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={fetchRows}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-display font-semibold text-ink hover:bg-ink/5 transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* Filter */}
      <div className="rounded-2xl border border-border bg-surface px-5 py-3 flex flex-wrap items-center gap-4 shadow-soft">
        <div className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-ink-muted" />
          <label htmlFor="statusFilter" className="text-xs font-medium text-ink-muted">Status:</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-border bg-canvas py-1.5 px-2.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="pending_payment">Pending approval</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <span className="ml-auto text-xs text-ink-muted">
          {loading ? 'Loading…' : `${filtered.length} student${filtered.length === 1 ? '' : 's'}`}
        </span>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-surface shadow-soft overflow-hidden">
        {loading ? (
          <SkeletonList />
        ) : filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-ink-muted border-b border-border">
                  <th className="px-5 py-2.5 font-semibold">Name</th>
                  <th className="px-5 py-2.5 font-semibold">Class</th>
                  <th className="px-5 py-2.5 font-semibold">Email</th>
                  <th className="px-5 py-2.5 font-semibold">Status</th>
                  <th className="px-5 py-2.5 font-semibold">Secret key</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((s) => (
                  <StudentRow key={s.id} student={s} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StudentRow({ student }) {
  const meta = STATUS_META[student.approval_status] ?? STATUS_META.pending_payment;
  return (
    <tr className="hover:bg-canvas/60 transition-colors">
      <td className="px-5 py-3 align-top">
        <p className="font-display font-semibold text-ink">{student.full_name ?? '—'}</p>
        <p className="text-[11px] text-ink-muted inline-flex items-center gap-1 mt-0.5">
          <Clock className="h-3 w-3" /> {fmtDate(student.created_at)}
        </p>
      </td>
      <td className="px-5 py-3 align-top">
        {student.class ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-premium/10 px-2 py-0.5 text-[10px] font-semibold text-premium">
            <GraduationCap className="h-3 w-3" />
            Class {student.class.grade}{student.class.name ? ` · ${student.class.name}` : ''}
          </span>
        ) : (
          <span className="text-xs text-ink-muted">—</span>
        )}
      </td>
      <td className="px-5 py-3 align-top">
        <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
          <Mail className="h-3.5 w-3.5" /> {student.email}
        </span>
      </td>
      <td className="px-5 py-3 align-top">
        <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold', meta.cls)}>
          {meta.label}
        </span>
      </td>
      <td className="px-5 py-3 align-top">
        <SecretKeyCell status={student.approval_status} secretKey={student.secret_key} />
      </td>
    </tr>
  );
}

function SecretKeyCell({ status, secretKey }) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const formatted = formatKey(secretKey);

  if (status !== 'active' || !formatted) {
    return <span className="text-xs italic text-ink-muted">Pending approval</span>;
  }

  function copy() {
    navigator.clipboard?.writeText(formatted)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => toast.error('Could not copy'));
  }

  return (
    <div className="inline-flex items-center gap-1.5">
      <code className="rounded-lg bg-canvas border border-border px-2.5 py-1 font-mono text-xs text-ink tracking-tight">
        {revealed ? formatted : '••••-••••-••••-••••'}
      </code>
      <button
        type="button"
        onClick={() => setRevealed((v) => !v)}
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-ink/5 transition-colors"
        aria-label={revealed ? 'Hide key' : 'Reveal key'}
        title={revealed ? 'Hide key' : 'Reveal key'}
      >
        {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
      </button>
      <button
        type="button"
        onClick={copy}
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ink-muted hover:text-premium hover:bg-premium/10 transition-colors"
        aria-label="Copy key"
        title="Copy key"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-premium" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}

function SkeletonList() {
  return (
    <ul className="divide-y divide-border">
      {Array.from({ length: 4 }).map((_, i) => (
        <li key={i} className="px-5 py-4 animate-pulse">
          <div className="h-3 w-40 bg-border/70 rounded mb-2" />
          <div className="h-2 w-56 bg-border/50 rounded" />
        </li>
      ))}
    </ul>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 px-6 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-premium/10 text-premium">
        <Users className="h-5 w-5" />
      </span>
      <p className="font-display text-sm font-semibold text-ink">No students yet</p>
      <p className="text-xs text-ink-muted max-w-xs">
        Enroll students from the Enroll Students page. Once the admin approves the batch,
        their secret keys appear here.
      </p>
    </div>
  );
}

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
}
