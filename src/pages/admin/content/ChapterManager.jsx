import { useEffect, useRef, useState } from 'react';
import { Plus, Pencil, Trash2, ChevronUp, ChevronDown, AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { toast } from '@/store/toastStore';
import { cn } from '@/lib/cn';
import { getAllSubjects, getAllChapters, createChapter, updateChapter, deleteChapter } from '@/lib/queries/admin';

const EMPTY_FORM = {
  subject_id: '', title: '', title_ur: '',
  description: '', order_index: 1, is_active: true,
};

// ── Shared modal/confirm (same pattern as SubjectManager) ─────────────────────

function Modal({ title, onClose, onSave, saving, children }) {
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface sm:rounded-3xl border border-border shadow-lift w-full sm:max-w-lg flex flex-col h-full sm:h-auto sm:max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-display text-base font-semibold tracking-tight text-ink">{title}</h2>
          <button type="button" onClick={onClose} className="p-1 rounded-lg text-ink-muted hover:text-ink hover:bg-canvas"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">{children}</div>
        <div className="border-t border-border px-6 py-4 flex justify-end gap-3">
          <Button variant="secondary" size="sm" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant="primary" size="sm" onClick={onSave} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
        </div>
      </div>
    </div>
  );
}

function ConfirmDialog({ message, onConfirm, onCancel }) {
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-surface sm:rounded-3xl border border-border shadow-lift p-8 sm:max-w-sm w-full text-center h-full sm:h-auto flex flex-col items-center justify-center" onClick={(e) => e.stopPropagation()}>
        <AlertTriangle className="h-8 w-8 text-accent-warm mx-auto mb-3" />
        <p className="font-display text-base font-semibold text-ink">{message}</p>
        <div className="mt-6 flex gap-3 justify-center">
          <Button variant="secondary" size="sm" onClick={onCancel}>Cancel</Button>
          <button type="button" onClick={onConfirm} className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 transition-colors">Delete</button>
        </div>
      </div>
    </div>
  );
}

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
  return <input className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40" {...props} />;
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function ChapterManager() {
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterSubject, setFilterSubject] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);

  async function loadAll(subjectId = filterSubject) {
    setLoading(true);
    const [subjRes, chapRes] = await Promise.all([
      getAllSubjects(),
      getAllChapters(subjectId || null),
    ]);
    if (subjRes.error) toast.error(subjRes.error.message);
    else setSubjects(subjRes.data ?? []);
    if (chapRes.error) toast.error(chapRes.error.message);
    else setChapters(chapRes.data ?? []);
    setLoading(false);
  }

  useEffect(() => { loadAll(); }, []);

  async function handleFilterChange(val) {
    setFilterSubject(val);
    await loadAll(val);
  }

  function openAdd() {
    setForm({ ...EMPTY_FORM, subject_id: filterSubject || (subjects[0]?.id ?? '') });
    setErrors({});
    setModal({ mode: 'add' });
  }

  function openEdit(c) {
    setForm({
      subject_id: c.subject_id,
      title: c.title,
      title_ur: c.title_ur ?? '',
      description: c.description ?? '',
      order_index: c.order_index,
      is_active: c.is_active,
    });
    setErrors({});
    setModal({ mode: 'edit', data: c });
  }

  function validate() {
    const e = {};
    if (!form.subject_id) e.subject_id = 'Select a subject';
    if (!form.title.trim()) e.title = 'Title is required';
    return e;
  }

  async function handleSave() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    if (modal.mode === 'add') {
      const { error } = await createChapter(form);
      if (error) toast.error(error.message);
      else { toast.success('Chapter created'); setModal(null); await loadAll(); }
    } else {
      const { error } = await updateChapter(modal.data.id, form);
      if (error) toast.error(error.message);
      else { toast.success('Chapter updated'); setModal(null); await loadAll(); }
    }
    setSaving(false);
  }

  async function handleToggleActive(c) {
    const { error } = await updateChapter(c.id, { is_active: !c.is_active });
    if (error) toast.error(error.message);
    else { toast.success(c.is_active ? 'Deactivated' : 'Activated'); await loadAll(); }
  }

  async function handleDelete(c) {
    const { error } = await deleteChapter(c.id);
    setConfirm(null);
    if (error) toast.error(error.message);
    else { toast.success('Chapter deleted'); await loadAll(); }
  }

  async function handleMove(idx, dir) {
    const list = [...chapters];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= list.length) return;
    await Promise.all([
      updateChapter(list[idx].id, { order_index: list[swapIdx].order_index }),
      updateChapter(list[swapIdx].id, { order_index: list[idx].order_index }),
    ]);
    await loadAll();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Chapters</h1>
          <p className="mt-0.5 text-sm text-ink-muted">Manage chapters within subjects</p>
        </div>
        <Button variant="primary" size="sm" onClick={openAdd}>
          <Plus className="h-4 w-4" /> New Chapter
        </Button>
      </div>

      {/* Subject filter */}
      <select
        value={filterSubject}
        onChange={(e) => handleFilterChange(e.target.value)}
        className="rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
      >
        <option value="">All Subjects</option>
        {subjects.map((s) => (
          <option key={s.id} value={s.id}>Class {s.class_level} — {s.name}</option>
        ))}
      </select>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-surface shadow-soft overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-sm text-ink-muted">Loading…</div>
        ) : chapters.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-sm text-ink-muted">No chapters found.</p>
            <button type="button" onClick={openAdd} className="mt-3 text-sm text-accent hover:underline">Add the first chapter</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-canvas/60">
                  {['Title', 'Urdu', 'Subject', 'Status', 'Order', ''].map((h) => (
                    <th key={h} className="text-left py-2.5 px-4 text-xs font-semibold text-ink-muted uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chapters.map((c, i) => (
                  <tr key={c.id} className={cn('border-b border-border/40 hover:bg-canvas/60 transition-colors', i % 2 === 1 ? 'bg-[#FBFAF7]' : '')}>
                    <td className="py-2.5 px-4 font-medium text-ink">{c.title}</td>
                    <td className="py-2.5 px-4 text-ink-muted font-urdu text-xs" dir="rtl">{c.title_ur ?? '—'}</td>
                    <td className="py-2.5 px-4 text-ink-muted text-xs">
                      {c.subjects ? `Class ${c.subjects.class_level} — ${c.subjects.name}` : '—'}
                    </td>
                    <td className="py-2.5 px-4">
                      <button type="button" onClick={() => handleToggleActive(c)}>
                        <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', c.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-canvas border border-border text-ink-muted')}>
                          {c.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </button>
                    </td>
                    <td className="py-2.5 px-4 text-ink-muted text-xs">{c.order_index}</td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" onClick={() => handleMove(i, -1)} className="p-1 text-ink-muted hover:text-ink hover:bg-canvas rounded-lg"><ChevronUp className="h-4 w-4" /></button>
                        <button type="button" onClick={() => handleMove(i, 1)} className="p-1 text-ink-muted hover:text-ink hover:bg-canvas rounded-lg"><ChevronDown className="h-4 w-4" /></button>
                        <button type="button" onClick={() => openEdit(c)} className="p-1 text-ink-muted hover:text-ink hover:bg-canvas rounded-lg"><Pencil className="h-4 w-4" /></button>
                        <button type="button" onClick={() => setConfirm({ chapter: c })} className="p-1 text-ink-muted hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <Modal
          title={modal.mode === 'add' ? 'New Chapter' : `Edit "${modal.data.title}"`}
          onClose={() => setModal(null)}
          onSave={handleSave}
          saving={saving}
        >
          <Field label="Subject" error={errors.subject_id}>
            <select
              value={form.subject_id}
              onChange={(e) => setForm((f) => ({ ...f, subject_id: e.target.value }))}
              className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
            >
              <option value="">Select a subject…</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>Class {s.class_level} — {s.name}</option>)}
            </select>
          </Field>
          <Field label="Title (English)" error={errors.title}>
            <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Real Numbers" />
          </Field>
          <Field label="Title (Urdu)">
            <Input value={form.title_ur} dir="rtl" className="font-urdu" onChange={(e) => setForm((f) => ({ ...f, title_ur: e.target.value }))} placeholder="حقیقی اعداد" />
          </Field>
          <Field label="Description">
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
              placeholder="Brief description of this chapter…"
              className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40 resize-none"
            />
          </Field>
          <Field label="Order Index">
            <Input type="number" min={0} value={form.order_index} onChange={(e) => setForm((f) => ({ ...f, order_index: Number(e.target.value) }))} />
          </Field>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))} className="h-4 w-4 rounded accent-accent" />
            <span className="text-sm text-ink">Active (visible to students)</span>
          </label>
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          message={`Delete "${confirm.chapter.title}"? All topics inside will also be deleted.`}
          onConfirm={() => handleDelete(confirm.chapter)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
