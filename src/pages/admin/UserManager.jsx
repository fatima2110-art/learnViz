import { useEffect, useRef, useState } from 'react';
import { Search, ChevronDown, AlertTriangle, X, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { toast } from '@/store/toastStore';
import { cn } from '@/lib/cn';
import { getAllUsers, updateUserRole } from '@/lib/queries/admin';

const FILTER_TABS = ['All', 'Free', 'Premium', 'Admin'];

function getInitials(name) {
  if (!name) return 'U';
  const p = name.trim().split(/\s+/);
  return p.length === 1 ? (p[0][0] ?? 'U').toUpperCase() : (p[0][0] + p[p.length - 1][0]).toUpperCase();
}

function getCurrentPlan(subs) {
  const active = (subs ?? []).find((s) => s.status === 'active');
  return active?.plan_type ?? 'free';
}

function planBadge(plan) {
  if (plan === 'yearly') return 'bg-accent/10 text-accent';
  if (plan === 'monthly') return 'bg-emerald-50 text-emerald-600';
  return 'bg-ink/5 text-ink-muted';
}

// ── Row action menu ───────────────────────────────────────────────────────────

function ActionMenu({ user, onRoleChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const fn = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, [open]);

  const newRole = user.role === 'admin' ? 'student' : 'admin';

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-canvas transition-colors"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-44 bg-surface rounded-2xl border border-border shadow-lift z-10 overflow-hidden py-1">
          <button
            type="button"
            onClick={() => { onRoleChange(user, newRole); setOpen(false); }}
            className="w-full text-left px-4 py-2 text-sm text-ink hover:bg-canvas transition-colors"
          >
            Make {newRole}
          </button>
          <button
            type="button"
            onClick={() => { toast.show('Deactivation requires server-side support.'); setOpen(false); }}
            className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors"
          >
            Deactivate
          </button>
        </div>
      )}
    </div>
  );
}

// ── Confirm dialog ────────────────────────────────────────────────────────────

function ConfirmDialog({ user, newRole, onConfirm, onCancel }) {
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-surface rounded-3xl border border-border shadow-lift p-8 max-w-sm w-full text-center" onClick={(e) => e.stopPropagation()}>
        <AlertTriangle className="h-8 w-8 text-accent-warm mx-auto mb-3" />
        <p className="font-display text-base font-semibold text-ink">
          Change {user.email} to <strong>{newRole}</strong>?
        </p>
        <div className="mt-6 flex gap-3 justify-center">
          <Button variant="secondary" size="sm" onClick={onCancel}>Cancel</Button>
          <Button variant="primary" size="sm" onClick={onConfirm}>Confirm</Button>
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function UserManager() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState('All');
  const [statusTab, setStatusTab] = useState('active'); // approval_status partition
  const [sortKey, setSortKey] = useState('created_at');
  const [sortAsc, setSortAsc] = useState(false);
  const [confirm, setConfirm] = useState(null); // { user, newRole }

  async function load() {
    setLoading(true);
    const { data, error } = await getAllUsers();
    if (error) toast.error(error.message);
    else setUsers(data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function toggleSort(key) {
    if (sortKey === key) setSortAsc((v) => !v);
    else { setSortKey(key); setSortAsc(false); }
  }

  async function handleRoleChange(user, newRole) {
    const { error } = await updateUserRole(user.id, newRole);
    if (error) toast.error(error.message);
    else { toast.success(`${user.email} is now ${newRole}`); await load(); }
    setConfirm(null);
  }

  const filtered = users
    .filter((u) => u.approval_status === statusTab)
    .filter((u) => {
      const plan = getCurrentPlan(u.subscriptions);
      if (filterTab === 'Premium') return plan !== 'free';
      if (filterTab === 'Free') return plan === 'free' && u.role !== 'admin';
      if (filterTab === 'Admin') return u.role === 'admin';
      return true;
    })
    .filter((u) => {
      const q = search.toLowerCase();
      return !q || u.email.toLowerCase().includes(q) || (u.full_name ?? '').toLowerCase().includes(q);
    })
    .sort((a, b) => {
      let va = a[sortKey] ?? '';
      let vb = b[sortKey] ?? '';
      if (typeof va === 'string') va = va.toLowerCase();
      if (typeof vb === 'string') vb = vb.toLowerCase();
      return sortAsc ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
    });

  function SortHeader({ label, colKey }) {
    const active = sortKey === colKey;
    return (
      <th
        className="text-left py-2.5 px-4 text-xs font-semibold text-ink-muted uppercase tracking-wide whitespace-nowrap cursor-pointer select-none hover:text-ink transition-colors"
        onClick={() => toggleSort(colKey)}
      >
        {label}
        {active && <span className="ml-1">{sortAsc ? '↑' : '↓'}</span>}
      </th>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Users</h1>
        <p className="mt-0.5 text-sm text-ink-muted">
          {loading ? '…' : `${users.length} total users`}
        </p>
      </div>

      {/* Search + filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            className="pl-9 pr-4 py-2 rounded-xl border border-border bg-canvas text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40 w-64"
          />
        </div>
        {/* Approval-status partition — reuse the ApprovalQueue green/warm palette */}
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setStatusTab('active')}
            className={cn('px-3 py-1.5 rounded-full text-xs font-display font-semibold transition-colors', statusTab === 'active' ? 'bg-premium text-white shadow-soft' : 'bg-ink/5 text-ink-muted hover:text-ink')}
          >
            Active
          </button>
          <button
            type="button"
            onClick={() => setStatusTab('rejected')}
            className={cn('px-3 py-1.5 rounded-full text-xs font-display font-semibold transition-colors', statusTab === 'rejected' ? 'bg-accent-warm text-white shadow-soft' : 'bg-ink/5 text-ink-muted hover:text-ink')}
          >
            Rejected
          </button>
        </div>
        <div className="flex gap-1.5">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterTab(tab)}
              className={cn('px-3 py-1.5 rounded-full text-xs font-medium transition-colors', filterTab === tab ? 'bg-accent text-white' : 'bg-ink/5 text-ink-muted hover:text-ink')}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-surface shadow-soft overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-sm text-ink-muted">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-sm text-ink-muted">No users match your filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-canvas/60">
                  <SortHeader label="User" colKey="full_name" />
                  <SortHeader label="Email" colKey="email" />
                  <th className="text-left py-2.5 px-4 text-xs font-semibold text-ink-muted uppercase tracking-wide">Class</th>
                  <th className="text-left py-2.5 px-4 text-xs font-semibold text-ink-muted uppercase tracking-wide">Role</th>
                  <th className="text-left py-2.5 px-4 text-xs font-semibold text-ink-muted uppercase tracking-wide">Plan</th>
                  <SortHeader label="Joined" colKey="created_at" />
                  <th className="py-2.5 px-4" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => {
                  const plan = getCurrentPlan(u.subscriptions);
                  return (
                    <tr key={u.id} className={cn('border-b border-border/40 hover:bg-canvas/60 transition-colors', i % 2 === 1 ? 'bg-[#FBFAF7]' : '')}>
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-white text-xs font-semibold">
                            {getInitials(u.full_name)}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-medium text-ink truncate">{u.full_name ?? '—'}</span>
                            {statusTab === 'rejected' && (
                              <span className="block text-xs italic text-accent-warm/90">
                                Rejected — {u.rejection_reason?.trim() || 'No reason provided'}
                              </span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-ink-muted">{u.email}</td>
                      <td className="py-2.5 px-4 text-ink-muted text-xs">{u.class_level ? `Class ${u.class_level}` : '—'}</td>
                      <td className="py-2.5 px-4">
                        <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', u.role === 'admin' ? 'bg-accent-warm/10 text-accent-warm' : 'bg-ink/5 text-ink-muted')}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-2.5 px-4">
                        <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', planBadge(plan))}>
                          {plan}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 text-ink-muted text-xs">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-2.5 px-4">
                        <ActionMenu
                          user={u}
                          onRoleChange={(user, newRole) => setConfirm({ user, newRole })}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {confirm && (
        <ConfirmDialog
          user={confirm.user}
          newRole={confirm.newRole}
          onConfirm={() => handleRoleChange(confirm.user, confirm.newRole)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
