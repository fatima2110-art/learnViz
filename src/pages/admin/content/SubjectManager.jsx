import { useEffect, useRef, useState } from 'react';
import { Plus, Pencil, ChevronUp, ChevronDown, AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { toast } from '@/store/toastStore';
import { cn } from '@/lib/cn';
import { getAllSubjects, createSubject, updateSubject } from '@/lib/queries/admin';

const CLASS_LEVELS = [9, 10, 11, 12];
const COLOR_PRESETS = [
  '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6',
  '#EC4899', '#64748B', '#EF4444', '#0EA5E9',
];

const EMPTY_FORM = {
  name: '', name_ur: '', class_level: 9,
  color_hex: '#3B82F6', order_index: 1, is_active: true,
};

// ── Modal ──────────────────────────────────────────────────────────────────────

function Modal({ title, onClose, onSave, saving, children }) {
  const firstRef = useRef(null);
  useEffect(() => { firstRef.current?.focus(); }, []);
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface sm:rounded-3xl border border-border shadow-lift w-full sm:max-w-md flex flex-col h-full sm:h-auto overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-display text-base font-semibold tracking-tight text-ink">{title}</h2>
          <button type="button" onClick={onClose} className="p-1 rounded-lg text-ink-muted hover:text-ink hover:bg-canvas">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-6 py-5 space-y-4" ref={firstRef} tabIndex={-1}>
          {children}
        </div>
        <div className="border-t border-border px-6 py-4 flex justify-end gap-3">
          <Button variant="secondary" size="sm" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant="primary" size="sm" onClick={onSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── ConfirmDialog ─────────────────────────────────────────────────────────────

function ConfirmDialog({ message, onConfirm, onCancel }) {
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div
        className="relative bg-surface sm:rounded-3xl border border-border shadow-lift p-8 sm:max-w-sm w-full text-center h-full sm:h-auto flex flex-col items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <AlertTriangle className="h-8 w-8 text-accent-warm mx-auto mb-3" />
        <p className="font-display text-base font-semibold text-ink">{message}</p>
        <div className="mt-6 flex gap-3 justify-center">
          <Button variant="secondary" size="sm" onClick={onCancel}>Cancel</Button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Field helpers ─────────────────────────────────────────────────────────────

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-ink-muted mb-1">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-accent-warm">{error}</p>}
    </div>
  );
}

function Input({ ...props }) {
  return (
    <input
      className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
      {...props}
    />
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function SubjectManager() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterClass, setFilterClass] = useState(null);
  const [modal, setModal] = useState(null); // null | { mode:'add'|'edit', data?:subject }
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null); // null | { subject, action }

  async function load() {
    setLoading(true);
    const { data, error } = await getAllSubjects();
    if (error) toast.error(error.message);
    else setSubjects(data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const displayed = filterClass
    ? subjects.filter((s) => s.class_level === filterClass)
    : subjects;

  function openAdd() {
    setForm(EMPTY_FORM);
    setErrors({});
    setModal({ mode: 'add' });
  }

  function openEdit(s) {
    setForm({
      name: s.name, name_ur: s.name_ur ?? '', class_level: s.class_level,
      color_hex: s.color_hex, order_index: s.order_index, is_active: s.is_active,
    });
    setErrors({});
    setModal({ mode: 'edit', data: s });
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    return e;
  }

  async function handleSave() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);

    if (modal.mode === 'add') {
      const { error } = await createSubject(form);
      if (error) toast.error(error.message);
      else { toast.success('Subject created'); setModal(null); await load(); }
    } else {
      const { error } = await updateSubject(modal.data.id, form);
      if (error) toast.error(error.message);
      else { toast.success('Subject updated'); setModal(null); await load(); }
    }
    setSaving(false);
  }

  async function handleToggleActive(s) {
    const { error } = await updateSubject(s.id, { is_active: !s.is_active });
    if (error) toast.error(error.message);
    else { toast.success(s.is_active ? 'Deactivated' : 'Activated'); await load(); }
  }

  async function handleMove(idx, dir) {
    const list = [...displayed];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= list.length) return;
    const a = list[idx];
    const b = list[swapIdx];
    await Promise.all([
      updateSubject(a.id, { order_index: b.order_index }),
      updateSubject(b.id, { order_index: a.order_index }),
    ]);
    await load();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Subjects</h1>
          <p className="mt-0.5 text-sm text-ink-muted">Manage curriculum subjects across all classes</p>
        </div>
        <Button variant="primary" size="sm" onClick={openAdd}>
          <Plus className="h-4 w-4" /> New Subject
        </Button>
      </div>

      {/* Filter chips */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setFilterClass(null)}
          className={cn('px-3 py-1 rounded-full text-xs font-medium transition-colors', !filterClass ? 'bg-accent text-white' : 'bg-ink/5 text-ink-muted hover:text-ink')}
        >
          All Classes
        </button>
        {CLASS_LEVELS.map((cl) => (
          <button
            key={cl}
            type="button"
            onClick={() => setFilterClass(cl)}
            className={cn('px-3 py-1 rounded-full text-xs font-medium transition-colors', filterClass === cl ? 'bg-accent text-white' : 'bg-ink/5 text-ink-muted hover:text-ink')}
          >
            Class {cl}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-surface shadow-soft overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-sm text-ink-muted">Loading…</div>
        ) : displayed.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-sm text-ink-muted">No subjects found.</p>
            <button type="button" onClick={openAdd} className="mt-3 text-sm text-accent hover:underline">Add the first subject</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-canvas/60">
                  {['Name', 'Urdu', 'Class', 'Status', 'Order', ''].map((h) => (
                    <th key={h} className="text-left py-2.5 px-4 text-xs font-semibold text-ink-muted uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {displayed.map((s, i) => (
                  <tr
                    key={s.id}
                    className={cn('border-b border-border/40 hover:bg-canvas/60 transition-colors', i % 2 === 1 ? 'bg-[#FBFAF7]' : '')}
                  >
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full shrink-0" style={{ background: s.color_hex }} />
                        <span className="font-medium text-ink">{s.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-ink-muted font-urdu text-xs" dir="rtl">{s.name_ur ?? '—'}</td>
                    <td className="py-2.5 px-4 text-ink-muted">Class {s.class_level}</td>
                    <td className="py-2.5 px-4">
                      <button type="button" onClick={() => handleToggleActive(s)}>
                        <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', s.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-canvas border border-border text-ink-muted')}>
                          {s.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </button>
                    </td>
                    <td className="py-2.5 px-4 text-ink-muted text-xs">{s.order_index}</td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" onClick={() => handleMove(i, -1)} className="p-1 text-ink-muted hover:text-ink hover:bg-canvas rounded-lg" title="Move up"><ChevronUp className="h-4 w-4" /></button>
                        <button type="button" onClick={() => handleMove(i, 1)} className="p-1 text-ink-muted hover:text-ink hover:bg-canvas rounded-lg" title="Move down"><ChevronDown className="h-4 w-4" /></button>
                        <button type="button" onClick={() => openEdit(s)} className="p-1 text-ink-muted hover:text-ink hover:bg-canvas rounded-lg" title="Edit"><Pencil className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      {modal && (
        <Modal
          title={modal.mode === 'add' ? 'New Subject' : `Edit "${modal.data.name}"`}
          onClose={() => setModal(null)}
          onSave={handleSave}
          saving={saving}
        >
          <Field label="Name (English)" error={errors.name}>
            <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Mathematics" />
          </Field>
          <Field label="Name (Urdu)">
            <Input value={form.name_ur} dir="rtl" className="font-urdu" onChange={(e) => setForm((f) => ({ ...f, name_ur: e.target.value }))} placeholder="ریاضی" />
          </Field>
          <Field label="Class Level">
            <select
              value={form.class_level}
              onChange={(e) => setForm((f) => ({ ...f, class_level: Number(e.target.value) }))}
              className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
            >
              {CLASS_LEVELS.map((cl) => <option key={cl} value={cl}>Class {cl}</option>)}
            </select>
          </Field>
          <Field label="Color">
            <div className="flex items-center gap-2 flex-wrap">
              {COLOR_PRESETS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, color_hex: c }))}
                  className={cn('h-7 w-7 rounded-full transition-transform hover:scale-110', form.color_hex === c && 'ring-2 ring-offset-2 ring-accent')}
                  style={{ background: c }}
                />
              ))}
              <input
                type="color"
                value={form.color_hex}
                onChange={(e) => setForm((f) => ({ ...f, color_hex: e.target.value }))}
                className="h-7 w-7 rounded-full cursor-pointer border border-border"
                title="Custom color"
              />
            </div>
          </Field>
          <Field label="Order Index">
            <Input
              type="number"
              min={0}
              value={form.order_index}
              onChange={(e) => setForm((f) => ({ ...f, order_index: Number(e.target.value) }))}
            />
          </Field>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
              className="h-4 w-4 rounded accent-accent"
            />
            <span className="text-sm text-ink">Active (visible to students)</span>
          </label>
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          message={confirm.message}
          onConfirm={confirm.onConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
