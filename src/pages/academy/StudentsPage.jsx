import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Users, Plus, KeyRound, Ban, GraduationCap, Phone, Clock, Filter,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import {
  listStudents,
  listClassesForDropdown,
  getStudentCredential,
  logCredentialView,
  revokeStudentAccess,
} from '@/lib/queries/academyStudents';
import EnrollStudentModal from '@/components/academy/EnrollStudentModal';
import CredentialsModal from '@/components/academy/CredentialsModal';
import RevokeAccessModal from '@/components/academy/RevokeAccessModal';
import { cn } from '@/lib/cn';

const STATUS_TABS = [
  { id: 'active',    label: 'Active' },
  { id: 'suspended', label: 'Suspended' },
];

export default function StudentsPage() {
  const profile   = useAuthStore((s) => s.profile);
  const academy   = useAuthStore((s) => s.academy);
  const academyId = academy?.id ?? null;
  const viewerId  = profile?.id ?? null;

  const [classes, setClasses]       = useState([]);
  const [classFilter, setClassFilter] = useState('all');
  const [statusTab, setStatusTab]   = useState('active');
  const [rows, setRows]             = useState([]);
  const [loading, setLoading]       = useState(true);

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [credential, setCredential] = useState(null);
  const [credentialOpen, setCredentialOpen] = useState(false);
  const [credentialBusyId, setCredentialBusyId] = useState(null);
  const [revokeFor, setRevokeFor]   = useState(null);

  // Load classes once for the filter dropdown
  useEffect(() => {
    if (!academyId) return;
    (async () => {
      const { data } = await listClassesForDropdown(academyId);
      setClasses(data);
    })();
  }, [academyId]);

  const fetchRows = useCallback(async () => {
    if (!academyId) return;
    setLoading(true);
    const { data, error } = await listStudents({
      academyId,
      status: statusTab,
      classId: classFilter === 'all' ? null : classFilter,
    });
    if (error) {
      toast.error(error.message);
      setRows([]);
    } else {
      setRows(data);
    }
    setLoading(false);
  }, [academyId, statusTab, classFilter]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  async function handleViewCredentials(student) {
    setCredentialBusyId(student.id);
    const { data, error } = await getStudentCredential(student.id);
    setCredentialBusyId(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (!data) {
      toast.error('No active credential found for this student.');
      return;
    }
    // Fire-and-forget audit log
    if (viewerId) logCredentialView(student.id, viewerId);

    setCredential({
      studentName:  student.full_name,
      studentPhone: student.phone,
      key:          data.key,
      classGrade:   data.academy_class?.grade ?? null,
      className:    data.academy_class?.name ?? null,
    });
    setCredentialOpen(true);
  }

  async function handleRevokeConfirm(reason) {
    if (!revokeFor) return;
    const target = revokeFor;
    const { error } = await revokeStudentAccess({ studentId: target.id, reason });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${target.full_name ?? 'Student'} access revoked`);
    setRows((prev) => prev.filter((r) => r.id !== target.id));
    setRevokeFor(null);
  }

  const classMap = useMemo(
    () => new Map(classes.map((c) => [c.id, c])),
    [classes],
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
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
            <h1
              style={{
                fontFamily: 'Space Grotesk, sans-serif',
                fontSize: '22px',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: '#1A1A2E',
              }}
            >
              Students
            </h1>
            <p className="text-[13px] text-ink-muted mt-0.5">
              Manage enrolled students in {academy?.name ?? 'your academy'}.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setEnrollOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-premium px-4 py-2 text-sm font-display font-semibold text-white shadow-soft hover:opacity-90 transition-all"
        >
          <Plus className="h-4 w-4" />
          Enroll student
        </button>
      </div>

      {/* Filters */}
      <div
        style={{
          background: 'white',
          border: '1.5px solid #EDEDF5',
          borderRadius: '16px',
        }}
        className="px-5 py-3 flex flex-wrap items-center gap-4"
      >
        {/* Status tabs */}
        <div role="tablist" className="inline-flex rounded-xl bg-canvas border border-border p-1">
          {STATUS_TABS.map((tab) => {
            const selected = statusTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setStatusTab(tab.id)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-display font-semibold transition-colors',
                  selected
                    ? 'bg-surface text-ink shadow-soft'
                    : 'text-ink-muted hover:text-ink',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Class filter */}
        <div className="flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-ink-muted" />
          <label htmlFor="classFilter" className="text-xs font-medium text-ink-muted">
            Class:
          </label>
          <select
            id="classFilter"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-lg border border-border bg-canvas py-1.5 px-2.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
          >
            <option value="all">All classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                Class {c.grade} · {c.name}
              </option>
            ))}
          </select>
        </div>

        <span className="ml-auto text-xs text-ink-muted">
          {loading ? 'Loading…' : `${rows.length} student${rows.length === 1 ? '' : 's'}`}
        </span>
      </div>

      {/* Table / list */}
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
          <EmptyState onAdd={() => setEnrollOpen(true)} statusTab={statusTab} />
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((s) => {
              const cls = s.academy_class ?? classMap.get(s.academy_class_id);
              return (
                <li key={s.id} className="px-5 py-4">
                  <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <p className="font-display text-sm font-semibold text-ink truncate">
                          {s.full_name ?? '—'}
                        </p>
                        {cls && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-premium/10 px-2 py-0.5 text-[10px] font-semibold text-premium">
                            <GraduationCap className="h-3 w-3" />
                            Class {cls.grade}{cls.name ? ` · ${cls.name}` : ''}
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
                        {statusTab === 'suspended' && s.rejection_reason && (
                          <span className="italic text-accent-warm/90">
                            Reason: {s.rejection_reason}
                          </span>
                        )}
                      </div>
                    </div>

                    {statusTab === 'active' && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleViewCredentials(s)}
                          disabled={credentialBusyId === s.id}
                          className={cn(
                            'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-display font-semibold transition-colors',
                            'border border-border bg-surface text-ink hover:bg-ink/5',
                            credentialBusyId === s.id && 'opacity-60 cursor-not-allowed',
                          )}
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          View credentials
                        </button>
                        <button
                          type="button"
                          onClick={() => setRevokeFor(s)}
                          className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-display font-semibold border border-border text-ink hover:bg-accent-warm/10 hover:text-accent-warm hover:border-accent-warm/40 transition-colors"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          Revoke
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Modals */}
      <EnrollStudentModal
        open={enrollOpen}
        onClose={() => setEnrollOpen(false)}
        onSuccess={() => {
          // Nothing to refresh on this page (enrolled students go to pending list)
          // but a friendly hint:
          if (statusTab === 'active') {
            // no-op — the student lands in pending, not here
          }
        }}
      />

      <CredentialsModal
        open={credentialOpen}
        onClose={() => setCredentialOpen(false)}
        credential={credential}
        title="Student credentials"
      />

      <RevokeAccessModal
        open={!!revokeFor}
        student={revokeFor}
        onClose={() => setRevokeFor(null)}
        onConfirm={handleRevokeConfirm}
      />
    </div>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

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

function EmptyState({ onAdd, statusTab }) {
  if (statusTab === 'suspended') {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 px-6 text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-premium/10 text-premium">
          <Ban className="h-5 w-5" />
        </span>
        <p className="font-display text-sm font-semibold text-ink">No suspended students</p>
        <p className="text-xs text-ink-muted max-w-xs">
          Revoked or rejected students will appear here.
        </p>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 px-6 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-premium/10 text-premium">
        <Users className="h-5 w-5" />
      </span>
      <p className="font-display text-sm font-semibold text-ink">No active students yet</p>
      <p className="text-xs text-ink-muted max-w-xs">
        Enroll a student — they'll appear in the pending list until you approve
        and issue their credentials.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-premium px-3.5 py-1.5 text-xs font-display font-semibold text-white shadow-soft hover:opacity-90 transition-all"
      >
        <Plus className="h-3.5 w-3.5" />
        Enroll first student
      </button>
    </div>
  );
}

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}
