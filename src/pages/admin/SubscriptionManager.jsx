import { useEffect, useRef, useState } from 'react';
import { Plus, X, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { toast } from '@/store/toastStore';
import { cn } from '@/lib/cn';
import { getAllSubscriptions, createSubscription, updateSubscription, searchUsers } from '@/lib/queries/admin';
import { logEvent } from '@/lib/analytics';

const STATUS_TABS = ['All', 'active', 'expired', 'cancelled'];
const PLAN_TYPES = ['monthly', 'yearly'];
const PAYMENT_METHODS = ['EasyPaisa', 'JazzCash', 'Bank Transfer', 'Cash'];

const PLAN_PRICES = { monthly: 299, yearly: 2499 };

function addMonths(date, months) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 16);
}

function statusBadge(status) {
  if (status === 'active') return 'bg-emerald-50 text-emerald-600';
  if (status === 'expired') return 'bg-ink/5 text-ink-muted';
  return 'bg-red-50 text-red-500';
}

function planBadge(plan) {
  if (plan === 'yearly') return 'bg-accent/10 text-accent';
  if (plan === 'monthly') return 'bg-emerald-50 text-emerald-600';
  return 'bg-ink/5 text-ink-muted';
}

// ── User autocomplete ─────────────────────────────────────────────────────────

function UserSearch({ value, onChange }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const fn = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, [open]);

  useEffect(() => {
    if (!query || query.length < 2) { setResults([]); return undefined; }
    setSearching(true);
    const t = setTimeout(async () => {
      const { data } = await searchUsers(query);
      setResults(data ?? []);
      setSearching(false);
      setOpen(true);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const selected = value?.id ? value : null;

  return (
    <div className="relative" ref={ref}>
      {selected ? (
        <div className="flex items-center justify-between rounded-xl border border-border bg-canvas px-3 py-2">
          <span className="text-sm text-ink">{selected.email} — {selected.full_name}</span>
          <button type="button" onClick={() => { onChange(null); setQuery(''); }} className="text-ink-muted hover:text-ink"><X className="h-4 w-4" /></button>
        </div>
      ) : (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length && setOpen(true)}
            placeholder="Search by email or name…"
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-border bg-canvas text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
          {searching && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-muted">…</span>}
        </div>
      )}
      {open && results.length > 0 && (
        <div className="absolute top-full mt-1 w-full bg-surface rounded-2xl border border-border shadow-lift z-10 overflow-hidden py-1">
          {results.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => { onChange(u); setOpen(false); setQuery(''); }}
              className="w-full text-left px-4 py-2 text-sm text-ink hover:bg-canvas transition-colors"
            >
              {u.email} {u.full_name && <span className="text-ink-muted">— {u.full_name}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Add modal ─────────────────────────────────────────────────────────────────

function AddModal({ onClose, onSaved }) {
  const now = new Date().toISOString().slice(0, 16);
  const [user, setUser] = useState(null);
  const [plan, setPlan] = useState('monthly');
  const [amount, setAmount] = useState(PLAN_PRICES.monthly);
  const [method, setMethod] = useState('EasyPaisa');
  const [startsAt, setStartsAt] = useState(now);
  const [expiresAt, setExpiresAt] = useState(addMonths(now, 1));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [onClose]);

  function handlePlanChange(p) {
    setPlan(p);
    setAmount(PLAN_PRICES[p]);
    setExpiresAt(addMonths(startsAt, p === 'monthly' ? 1 : 12));
  }

  function handleStartChange(val) {
    setStartsAt(val);
    setExpiresAt(addMonths(val, plan === 'monthly' ? 1 : 12));
  }

  async function handleSave() {
    if (!user) { toast.error('Select a user'); return; }
    setSaving(true);
    const { error } = await createSubscription({
      user_id: user.id,
      plan_type: plan,
      status: 'active',
      amount_pkr: Number(amount),
      payment_method: method,
      starts_at: new Date(startsAt).toISOString(),
      expires_at: new Date(expiresAt).toISOString(),
    });
    setSaving(false);
    if (error) toast.error(error.message);
    else {
      toast.success('Subscription added');
      logEvent('subscription_upgraded', { user_id: user.id, plan_type: plan });
      onSaved();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface sm:rounded-3xl border border-border shadow-lift w-full sm:max-w-lg flex flex-col h-full sm:h-auto overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-display text-base font-semibold tracking-tight text-ink">Add Subscription</h2>
          <button type="button" onClick={onClose} className="p-1 rounded-lg text-ink-muted hover:text-ink hover:bg-canvas"><X className="h-5 w-5" /></button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1">User *</label>
            <UserSearch value={user} onChange={setUser} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1">Plan</label>
              <select value={plan} onChange={(e) => handlePlanChange(e.target.value)} className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40">
                {PLAN_TYPES.map((p) => <option key={p} value={p}>{p} — PKR {PLAN_PRICES[p]}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1">Payment Method</label>
              <select value={method} onChange={(e) => setMethod(e.target.value)} className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40">
                {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1">Amount (PKR)</label>
            <input type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1">Starts At</label>
              <input type="datetime-local" value={startsAt} onChange={(e) => handleStartChange(e.target.value)} className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40" />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1">Expires At</label>
              <input type="datetime-local" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40" />
            </div>
          </div>
        </div>
        <div className="border-t border-border px-6 py-4 flex justify-end gap-3">
          <Button variant="secondary" size="sm" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant="primary" size="sm" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Add Subscription'}</Button>
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function SubscriptionManager() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [showAdd, setShowAdd] = useState(false);

  async function load() {
    setLoading(true);
    const { data, error } = await getAllSubscriptions();
    if (error) toast.error(error.message);
    else setSubs(data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const filtered = subs.filter((s) => filterStatus === 'All' || s.status === filterStatus);

  async function handleCancel(sub) {
    const { error } = await updateSubscription(sub.id, { status: 'cancelled' });
    if (error) toast.error(error.message);
    else { toast.success('Subscription cancelled'); await load(); }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Subscriptions</h1>
          <p className="mt-0.5 text-sm text-ink-muted">Manual subscription records (EasyPaisa / JazzCash receipts)</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4" /> Add Subscription
        </Button>
      </div>

      {/* Status filter chips */}
      <div className="flex gap-2 flex-wrap">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilterStatus(tab)}
            className={cn('px-3 py-1.5 rounded-full text-xs font-medium transition-colors', filterStatus === tab ? 'bg-accent text-white' : 'bg-ink/5 text-ink-muted hover:text-ink')}
          >
            {tab === 'All' ? 'All' : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-surface shadow-soft overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-sm text-ink-muted">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-sm text-ink-muted">No subscriptions found.</p>
            <button type="button" onClick={() => setShowAdd(true)} className="mt-3 text-sm text-accent hover:underline">Add the first subscription</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-canvas/60">
                  {['User', 'Plan', 'Status', 'Amount (PKR)', 'Method', 'Starts', 'Expires', ''].map((h) => (
                    <th key={h} className="text-left py-2.5 px-4 text-xs font-semibold text-ink-muted uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s.id} className={cn('border-b border-border/40 hover:bg-canvas/60 transition-colors', i % 2 === 1 ? 'bg-[#FBFAF7]' : '')}>
                    <td className="py-2.5 px-4">
                      <p className="font-medium text-ink">{s.users?.full_name ?? '—'}</p>
                      <p className="text-[11px] text-ink-muted">{s.users?.email}</p>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', planBadge(s.plan_type))}>{s.plan_type}</span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', statusBadge(s.status))}>{s.status}</span>
                    </td>
                    <td className="py-2.5 px-4 text-ink-muted">{s.amount_pkr?.toLocaleString() ?? '—'}</td>
                    <td className="py-2.5 px-4 text-ink-muted text-xs">{s.payment_method ?? '—'}</td>
                    <td className="py-2.5 px-4 text-ink-muted text-xs">{s.starts_at ? new Date(s.starts_at).toLocaleDateString() : '—'}</td>
                    <td className="py-2.5 px-4 text-ink-muted text-xs">{s.expires_at ? new Date(s.expires_at).toLocaleDateString() : '—'}</td>
                    <td className="py-2.5 px-4">
                      {s.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => handleCancel(s)}
                          className="text-xs text-red-500 hover:underline"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAdd && (
        <AddModal onClose={() => setShowAdd(false)} onSaved={() => { setShowAdd(false); load(); }} />
      )}
    </div>
  );
}
