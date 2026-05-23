import { useCallback, useEffect, useState } from 'react';
import {
  GraduationCap, Plus, Pencil, Trash2, Check, X, Users,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import {
  listClasses,
  createClass,
  renameClass,
  deleteClass,
} from '@/lib/queries/academy';
import AddClassModal from '@/components/academy/AddClassModal';
import { cn } from '@/lib/cn';

export default function ClassesPage() {
  const academy = useAuthStore((s) => s.academy);
  const academyId = academy?.id ?? null;

  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [busyIds, setBusyIds] = useState(() => new Set());

  const fetchRows = useCallback(async () => {
    if (!academyId) return;
    setLoading(true);
    const { data, error } = await listClasses(academyId);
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

  async function handleCreate({ grade, name }) {
    const { data, error } = await createClass(academyId, { grade, name });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Class "${data.name}" created`);
    setRows((prev) => sortClasses([...prev, { ...data, student_count: 0 }]));
    setModalOpen(false);
  }

  function startRename(row) {
    setEditingId(row.id);
    setEditingName(row.name);
  }

  function cancelRename() {
    setEditingId(null);
    setEditingName('');
  }

  async function commitRename(row) {
    const next = editingName.trim();
    if (next.length < 2) {
      toast.error('Class name must be at least 2 characters.');
      return;
    }
    if (next === row.name) {
      cancelRename();
      return;
    }
    markBusy(row.id, true);
    const { error } = await renameClass(row.id, next);
    markBusy(row.id, false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, name: next } : r)));
    cancelRename();
    toast.success('Class renamed');
  }

  async function handleDelete(row) {
    if (row.student_count > 0) {
      toast.error(
        `Can't delete — ${row.student_count} student${row.student_count === 1 ? '' : 's'} still enrolled.`,
      );
      return;
    }
    if (!window.confirm(`Delete "${row.name}"? This cannot be undone.`)) return;

    markBusy(row.id, true);
    const { error } = await deleteClass(row.id);
    markBusy(row.id, false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== row.id));
    toast.success(`Class "${row.name}" deleted`);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3.5">
          <span
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-premium"
            style={{ background: '#F0EDFF', border: '1.5px solid #DDD0FF' }}
          >
            <GraduationCap className="h-5 w-5" />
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
              Classes
            </h1>
            <p className="text-[13px] text-ink-muted mt-0.5">
              Class groups inside {academy?.name ?? 'your academy'}.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-premium px-4 py-2 text-sm font-display font-semibold text-white shadow-soft hover:opacity-90 transition-all"
        >
          <Plus className="h-4 w-4" />
          Add class
        </button>
      </div>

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
          <EmptyState onAdd={() => setModalOpen(true)} />
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((row) => (
              <li key={row.id} className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-premium/10 text-premium font-display font-bold text-sm">
                    {row.grade}
                  </span>

                  <div className="flex-1 min-w-0">
                    {editingId === row.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename(row);
                            if (e.key === 'Escape') cancelRename();
                          }}
                          autoFocus
                          className="flex-1 rounded-lg border border-accent bg-canvas px-2.5 py-1 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/30"
                        />
                        <button
                          type="button"
                          onClick={() => commitRename(row)}
                          disabled={busyIds.has(row.id)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-premium text-white hover:opacity-90 disabled:opacity-60"
                          aria-label="Save"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={cancelRename}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface text-ink-muted hover:text-ink"
                          aria-label="Cancel"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <p className="font-display text-sm font-semibold text-ink truncate">
                          {row.name}
                        </p>
                        <div className="mt-0.5 flex items-center gap-3 text-xs text-ink-muted">
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" />
                            {row.student_count} enrolled
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {editingId !== row.id && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startRename(row)}
                        disabled={busyIds.has(row.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-ink/5 transition-colors disabled:opacity-60"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(row)}
                        disabled={busyIds.has(row.id) || row.student_count > 0}
                        title={row.student_count > 0 ? 'Class has enrolled students' : 'Delete class'}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                          row.student_count > 0
                            ? 'border border-border text-ink-muted/50 cursor-not-allowed'
                            : 'border border-border text-ink hover:bg-accent-warm/10 hover:text-accent-warm hover:border-accent-warm/40',
                          busyIds.has(row.id) && 'opacity-60 cursor-not-allowed',
                        )}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <AddClassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleCreate}
      />
    </div>
  );
}

function sortClasses(list) {
  return [...list].sort((a, b) => {
    if (a.grade !== b.grade) return a.grade - b.grade;
    return new Date(a.created_at) - new Date(b.created_at);
  });
}

function SkeletonList() {
  return (
    <ul className="divide-y divide-border">
      {Array.from({ length: 3 }).map((_, i) => (
        <li key={i} className="px-5 py-4 animate-pulse flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-border/60" />
          <div className="flex-1">
            <div className="h-3 w-40 bg-border/70 rounded mb-2" />
            <div className="h-2 w-24 bg-border/50 rounded" />
          </div>
        </li>
      ))}
    </ul>
  );
}

function EmptyState({ onAdd }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 px-6 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-premium/10 text-premium">
        <GraduationCap className="h-5 w-5" />
      </span>
      <p className="font-display text-sm font-semibold text-ink">No classes yet</p>
      <p className="text-xs text-ink-muted max-w-xs">
        Create your first class group to start enrolling students.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-premium px-3.5 py-1.5 text-xs font-display font-semibold text-white shadow-soft hover:opacity-90 transition-all"
      >
        <Plus className="h-3.5 w-3.5" />
        Add first class
      </button>
    </div>
  );
}
