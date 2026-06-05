import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  UserCheck, Check, X, GraduationCap, Phone, Clock,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import {
  listPendingStudents,
  rejectPendingStudent,
} from '@/lib/queries/academyStudents';
import CredentialsModal from '@/components/academy/CredentialsModal';
import BulkApproveModal from '@/components/academy/BulkApproveModal';
import RejectStudentModal from '@/components/academy/RejectStudentModal';
import { cn } from '@/lib/cn';

export default function AcademyPendingStudentsPage() {
  const academy   = useAuthStore((s) => s.academy);
  const academyId = academy?.id ?? null;

  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(() => new Set());
  const [busyIds, setBusyIds]   = useState(() => new Set());

  // Single-approval credentials modal
  const [singleCred, setSingleCred] = useState(null);
  const [singleOpen, setSingleOpen] = useState(false);

  // Bulk-approval modal
  const [bulkCreds, setBulkCreds]   = useState([]);
  const [bulkOpen, setBulkOpen]     = useState(false);

  const [rejectFor, setRejectFor]   = useState(null);

  // Map of pending students by id so the bulk modal can look up phone numbers
  // for WhatsApp per row.
  const studentsById = useMemo(
    () => new Map(rows.map((r) => [r.id, r])),
    [rows],
  );

  const fetchRows = useCallback(async () => {
    if (!academyId) return;
    setLoading(true);
    const { data, error } = await listPendingStudents(academyId);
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

  function markBusy(id, on) {
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  // ── Approve via edge function ─────────────────────────────────────────────

  async function callApprove(studentIds) {
    const body = studentIds.length === 1
      ? { student_id: studentIds[0] }
      : { student_ids: studentIds };

    const { data, error } = await supabase.functions.invoke('approve-student', { body });

    if (error) {
      const code = await readErrorCode(error);
      throw new Error(APPROVE_ERROR_MESSAGES[code] ?? APPROVE_ERROR_MESSAGES.server_error);
    }
    if (data?.error) {
      throw new Error(APPROVE_ERROR_MESSAGES[data.error] ?? APPROVE_ERROR_MESSAGES.server_error);
    }
    return data;
  }

  async function handleApproveOne(student) {
    markBusy(student.id, true);
    try {
      const data = await callApprove([student.id]);
      const cred = data.credentials?.[0];
      if (!cred) {
        toast.error('Approval succeeded but credentials were not returned.');
      } else {
        setSingleCred({
          studentName:  cred.student_name,
          studentPhone: student.phone,
          key:          cred.key,
          classGrade:   cred.class_grade,
          className:    cred.class_name,
        });
        setSingleOpen(true);
        toast.success(`${cred.student_name} approved`);
      }
      // Drop from the queue locally
      setRows((prev) => prev.filter((r) => r.id !== student.id));
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(student.id);
        return next;
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      markBusy(student.id, false);
    }
  }

  async function handleApproveBulk() {
    const ids = Array.from(selected);
    if (!ids.length) return;
    try {
      const data = await callApprove(ids);
      setBulkCreds(data.credentials ?? []);
      setBulkOpen(true);
      toast.success(`${data.approved_count} student${data.approved_count === 1 ? '' : 's'} approved`);
      setRows((prev) => prev.filter((r) => !ids.includes(r.id)));
      setSelected(new Set());
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleRejectConfirm(reason) {
    if (!rejectFor) return;
    const target = rejectFor;
    markBusy(target.id, true);
    const { error } = await rejectPendingStudent({ studentId: target.id, reason });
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

  // ── Selection helpers ─────────────────────────────────────────────────────

  const allSelected  = rows.length > 0 && selected.size === rows.length;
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3.5">
          <span
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white"
            style={{ background: 'linear-gradient(135deg, #E8956E, #F59E0B)' }}
          >
            <UserCheck className="h-5 w-5" />
          </span>
          <div>
            <h1
              style={{
                fontFamily: 'Space Grotesk, sans-serif',
                fontSize: '22px',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: '#1A1A2E',
              }}
            >
              Pending Students
            </h1>
            <p className="text-[13px] text-ink-muted mt-0.5">
              Review and approve enrollments. Credentials are revealed at approval.
            </p>
          </div>
        </div>
      </div>

      {/* Bulk actions bar */}
      {!loading && rows.length > 0 && (
        <div
          style={{
            background: 'white',
            border: '1.5px solid #EDEDF5',
            borderRadius: '16px',
          }}
          className="px-5 py-3 flex items-center justify-between gap-3 flex-wrap"
        >
          <label className="inline-flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={allSelected}
              ref={(el) => { if (el) el.indeterminate = someSelected; }}
              onChange={toggleAll}
              className="h-4 w-4 rounded border-border accent-accent"
            />
            <span className="font-medium">
              {selected.size > 0 ? `${selected.size} selected` : `${rows.length} pending`}
            </span>
          </label>

          <button
            type="button"
            onClick={handleApproveBulk}
            disabled={selected.size === 0}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-display font-semibold transition-all',
              'bg-premium text-white shadow-soft hover:opacity-90',
              'disabled:opacity-50 disabled:cursor-not-allowed',
            )}
          >
            <Check className="h-3.5 w-3.5" />
            Approve selected
          </button>
        </div>
      )}

      {/* List */}
      <div
        style={{
          background: 'white',
          border: '1.5px solid #EDEDF5',
          borderRadius: '16px',
          overflow: 'hidden',
        }}
      >
        {loading ? (
          <SkeletonList />
        ) : rows.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((s) => (
              <li key={s.id} className="px-5 py-4">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={selected.has(s.id)}
                    onChange={() => toggleOne(s.id)}
                    className="mt-1.5 h-4 w-4 rounded border-border accent-accent"
                    aria-label={`Select ${s.full_name}`}
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <p className="font-display text-sm font-semibold text-ink truncate">
                        {s.full_name ?? '—'}
                      </p>
                      {s.academy_class && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-premium/10 px-2 py-0.5 text-[10px] font-semibold text-premium">
                          <GraduationCap className="h-3 w-3" />
                          Class {s.academy_class.grade}{s.academy_class.name ? ` · ${s.academy_class.name}` : ''}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                        <Clock className="h-3 w-3" />
                        Enrolled {fmtDate(s.created_at)}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
                      {s.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5" /> {s.phone}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleApproveOne(s)}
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
                      className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-display font-semibold border border-border text-ink hover:bg-accent-warm/10 hover:text-accent-warm hover:border-accent-warm/40 transition-colors disabled:opacity-60"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Modals */}
      <CredentialsModal
        open={singleOpen}
        onClose={() => setSingleOpen(false)}
        credential={singleCred}
        title="Student approved"
      />

      <BulkApproveModal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        credentials={bulkCreds}
        academyName={academy?.name}
        studentsById={studentsById}
      />

      <RejectStudentModal
        open={!!rejectFor}
        student={rejectFor}
        onClose={() => setRejectFor(null)}
        onConfirm={handleRejectConfirm}
      />
    </div>
  );
}

// ── helpers ────────────────────────────────────────────────────────────────

const APPROVE_ERROR_MESSAGES = {
  unauthorized:      'You need to sign in again to approve students.',
  forbidden:         "You don't have permission to approve these students.",
  academy_suspended: 'Your academy is suspended. Approvals are paused.',
  invalid_request:   'Invalid approval request.',
  server_error:      "Something went wrong on our end. Please try again.",
};

async function readErrorCode(error) {
  try {
    const body = await error?.context?.json?.();
    if (body && typeof body.error === 'string') return body.error;
  } catch {
    /* fall through */
  }
  return 'server_error';
}

function SkeletonList() {
  return (
    <ul className="divide-y divide-border">
      {Array.from({ length: 3 }).map((_, i) => (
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
        <UserCheck className="h-5 w-5" />
      </span>
      <p className="font-display text-sm font-semibold text-ink">Queue clear</p>
      <p className="text-xs text-ink-muted max-w-xs">
        Enroll a student to start. They'll show up here for approval before
        their credentials are issued.
      </p>
    </div>
  );
}

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}
