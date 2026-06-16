import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, AlertTriangle, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/Button';
import { toast } from '@/store/toastStore';
import { cn } from '@/lib/cn';
import { supabase } from '@/lib/supabase';
import { JSONBuilder } from '@/pages/admin/JSONBuilder';
import {
  getAllSubjects, getAllChapters,
  getAllTopics, getTopicForEdit, createTopic, updateTopic, deleteTopic,
} from '@/lib/queries/admin';

const ANIMATION_TYPES = ['chemistry', 'math', 'physics', 'biology', 'generic'];

function categoryFromJsonType(jsonType) {
  if (!jsonType) return 'generic';
  if (['combustion_reaction', 'acid_base', 'displacement'].includes(jsonType)) return 'chemistry';
  if (['geometric_proof', 'algebra_step', 'graph_plot'].includes(jsonType)) return 'math';
  if (['force_simulation', 'wave_motion', 'circuit'].includes(jsonType)) return 'physics';
  if (['cell_process', 'organ_system', 'life_cycle'].includes(jsonType)) return 'biology';
  return 'generic';
}

const EMPTY_FORM = {
  chapter_id: '', title: '', title_ur: '',
  explanation: '', explanation_ur: '',
  animation_type: 'generic', animation_json: null,
  is_premium: false, thumbnail_url: '',
  duration_secs: 60, order_index: 1,
};

// ── Shared utils ──────────────────────────────────────────────────────────────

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

function Textarea({ rows = 5, ...props }) {
  return <textarea rows={rows} className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/40 resize-none" {...props} />;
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
          <button type="button" onClick={onConfirm} className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Delete</button>
        </div>
      </div>
    </div>
  );
}

// ── Markdown textarea with preview tab ────────────────────────────────────────

function MarkdownField({ label, value, onChange, placeholder, dir }) {
  const [tab, setTab] = useState('edit');
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-xs font-medium text-ink-muted">{label}</label>
        <div className="flex gap-1">
          {['edit', 'preview'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn('px-2 py-0.5 rounded text-[10px] font-medium transition-colors', tab === t ? 'bg-accent/10 text-accent' : 'text-ink-muted hover:text-ink')}
            >
              {t === 'edit' ? 'Edit' : 'Preview'}
            </button>
          ))}
        </div>
      </div>
      {tab === 'edit' ? (
        <Textarea value={value} onChange={onChange} placeholder={placeholder} dir={dir} rows={6} />
      ) : (
        <div className={cn('rounded-xl border border-border bg-surface px-4 py-3 min-h-[144px] prose prose-sm prose-ink max-w-none text-sm', dir === 'rtl' && 'font-urdu')} dir={dir}>
          {value ? <ReactMarkdown>{value}</ReactMarkdown> : <p className="text-ink-muted italic">Nothing to preview.</p>}
        </div>
      )}
    </div>
  );
}

// ── Topic form modal ──────────────────────────────────────────────────────────

function TopicModal({ mode, topicId, subjects, onClose, onSaved }) {
  const [chapters, setChapters] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(mode === 'edit');
  const [uploading, setUploading] = useState(false);
  const [showJsonBuilder, setShowJsonBuilder] = useState(false);
  const [filterSubject, setFilterSubject] = useState('');

  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape' && !showJsonBuilder) onClose(); };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [onClose, showJsonBuilder]);

  useEffect(() => {
    getAllChapters(filterSubject || null).then(({ data }) => setChapters(data ?? []));
  }, [filterSubject]);

  useEffect(() => {
    if (mode === 'edit' && topicId) {
      getTopicForEdit(topicId).then(({ data, error }) => {
        if (error) { toast.error(error.message); onClose(); return; }

        // Ensure animation_json is an object, not a string
        let animationJson = data.animation_json;
        if (typeof animationJson === 'string') {
          try {
            animationJson = JSON.parse(animationJson);
          } catch (e) {
            console.error('Failed to parse animation_json from database', e);
            animationJson = null;
          }
        }

        setForm({
          chapter_id: data.chapter_id,
          title: data.title,
          title_ur: data.title_ur ?? '',
          explanation: data.explanation,
          explanation_ur: data.explanation_ur ?? '',
          animation_type: data.animation_type ?? 'generic',
          animation_json: animationJson,
          is_premium: data.is_premium,
          thumbnail_url: data.thumbnail_url ?? '',
          duration_secs: data.duration_secs ?? 60,
          order_index: data.order_index ?? 1,
        });
        setLoading(false);
      });
    }
  }, [mode, topicId]);

  async function handleThumbnailUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const path = `topics/${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
    const { error } = await supabase.storage.from('topic-thumbnails').upload(path, file, { upsert: true });
    if (error) { toast.error(`Upload failed: ${error.message}`); setUploading(false); return; }
    const { data: { publicUrl } } = supabase.storage.from('topic-thumbnails').getPublicUrl(path);
    setForm((f) => ({ ...f, thumbnail_url: publicUrl }));
    setUploading(false);
    toast.success('Thumbnail uploaded');
  }

  function validate() {
    const e = {};
    if (!form.chapter_id) e.chapter_id = 'Select a chapter';
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.explanation.trim()) e.explanation = 'Explanation is required';
    return e;
  }

  async function handleSave() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    const payload = { ...form };

    // Dev: verify payload contains animation_json
    if (process.env.NODE_ENV === 'development' && !payload.animation_json) {
      console.warn('handleSave: payload.animation_json is missing or null', payload);
    }

    if (mode === 'add') {
      const { error } = await createTopic(payload);
      if (error) toast.error(error.message);
      else { toast.success('Topic created'); onSaved(); }
    } else {
      const { error, data } = await updateTopic(topicId, payload);
      if (error) {
        toast.error(error.message);
      } else {
        // Verify the returned row has the new animation_json
        if (data && payload.animation_json && JSON.stringify(data.animation_json) !== JSON.stringify(payload.animation_json)) {
          console.error('handleSave: Database returned different animation_json than what was sent', {
            sent: payload.animation_json,
            returned: data.animation_json,
          });
          toast.error('⚠️ Animation JSON may not have saved correctly. Please reopen and verify.');
          setSaving(false);
          return;
        }
        toast.success('Topic updated');
        onSaved();
      }
    }
    setSaving(false);
  }

  function handleJsonBuilderSave(json) {
    const category = categoryFromJsonType(json?.type);
    setForm((f) => ({ ...f, animation_json: json, animation_type: category }));
    setShowJsonBuilder(false);
  }

  const f = form;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-4">
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
        <div className="relative bg-surface sm:rounded-3xl border border-border shadow-lift w-full sm:max-w-2xl flex flex-col h-full sm:h-auto sm:max-h-[92vh]">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
            <h2 className="font-display text-base font-semibold tracking-tight text-ink">
              {mode === 'add' ? 'New Topic' : 'Edit Topic'}
            </h2>
            <button type="button" onClick={onClose} className="p-1 rounded-lg text-ink-muted hover:text-ink hover:bg-canvas"><X className="h-5 w-5" /></button>
          </div>

          {loading ? (
            <div className="flex-1 flex items-center justify-center py-16 text-sm text-ink-muted">Loading…</div>
          ) : (
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Chapter selector */}
              <div className="grid grid-cols-2 gap-3">
                <Field label="Filter by Subject">
                  <select
                    value={filterSubject}
                    onChange={(e) => setFilterSubject(e.target.value)}
                    className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
                  >
                    <option value="">All Subjects</option>
                    {subjects.map((s) => <option key={s.id} value={s.id}>Class {s.class_level} — {s.name}</option>)}
                  </select>
                </Field>
                <Field label="Chapter *" error={errors.chapter_id}>
                  <select
                    value={f.chapter_id}
                    onChange={(e) => setForm((x) => ({ ...x, chapter_id: e.target.value }))}
                    className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
                  >
                    <option value="">Select chapter…</option>
                    {chapters.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                </Field>
              </div>

              {/* Titles */}
              <div className="grid grid-cols-2 gap-3">
                <Field label="Title (English) *" error={errors.title}>
                  <Input value={f.title} onChange={(e) => setForm((x) => ({ ...x, title: e.target.value }))} placeholder="e.g. Pythagoras Theorem" />
                </Field>
                <Field label="Title (Urdu)">
                  <Input value={f.title_ur} dir="rtl" className="font-urdu" onChange={(e) => setForm((x) => ({ ...x, title_ur: e.target.value }))} placeholder="فیثاغورث کا نظریہ" />
                </Field>
              </div>

              {/* Explanations */}
              <MarkdownField
                label="Explanation (English) *"
                value={f.explanation}
                onChange={(e) => setForm((x) => ({ ...x, explanation: e.target.value }))}
                placeholder="Markdown supported. Use ## for headings, **bold**, $$math$$…"
              />
              {errors.explanation && <p className="-mt-3 text-xs text-accent-warm">{errors.explanation}</p>}

              <MarkdownField
                label="Explanation (Urdu)"
                value={f.explanation_ur}
                onChange={(e) => setForm((x) => ({ ...x, explanation_ur: e.target.value }))}
                placeholder="اردو وضاحت…"
                dir="rtl"
              />

              {/* Animation */}
              <div className="rounded-xl border border-border bg-canvas p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-ink-muted uppercase tracking-wide">Animation</p>
                  <Button variant="secondary" size="sm" onClick={() => setShowJsonBuilder(true)}>
                    Open JSON Builder
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Animation Type">
                    <select
                      value={f.animation_type}
                      onChange={(e) => setForm((x) => ({ ...x, animation_type: e.target.value }))}
                      className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
                    >
                      {ANIMATION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </Field>
                  <Field label="Duration (seconds)">
                    <Input type="number" min={10} value={f.duration_secs} onChange={(e) => setForm((x) => ({ ...x, duration_secs: Number(e.target.value) }))} />
                  </Field>
                </div>
                {f.animation_json ? (
                  <p className="text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1.5 rounded-lg">
                    JSON set — type: <strong>{f.animation_json.type}</strong>, steps: <strong>{f.animation_json.steps?.length ?? 0}</strong>
                  </p>
                ) : (
                  <p className="text-xs text-ink-muted">No animation JSON set yet. Use the JSON Builder above.</p>
                )}
              </div>

              {/* Thumbnail */}
              <Field label="Thumbnail">
                <div className="flex items-center gap-3">
                  {f.thumbnail_url && (
                    <img src={f.thumbnail_url} alt="thumbnail" className="h-16 w-24 object-cover rounded-xl border border-border" />
                  )}
                  <div className="flex-1">
                    <label className={cn('flex flex-col items-center gap-1 rounded-xl border-2 border-dashed border-border bg-canvas px-4 py-3 cursor-pointer hover:border-accent/40 transition-colors', uploading && 'opacity-50 pointer-events-none')}>
                      <span className="text-xs text-ink-muted">{uploading ? 'Uploading…' : 'Click or drag image here'}</span>
                      <input type="file" accept="image/*" className="sr-only" onChange={handleThumbnailUpload} disabled={uploading} />
                    </label>
                    <p className="mt-1 text-[10px] text-ink-muted">Requires "topic-thumbnails" bucket in Supabase Storage (public read)</p>
                  </div>
                </div>
              </Field>

              {/* Misc */}
              <div className="grid grid-cols-2 gap-3 items-end">
                <Field label="Order Index">
                  <Input type="number" min={0} value={f.order_index} onChange={(e) => setForm((x) => ({ ...x, order_index: Number(e.target.value) }))} />
                </Field>
                <label className="flex items-center gap-2 cursor-pointer pb-2">
                  <input type="checkbox" checked={f.is_premium} onChange={(e) => setForm((x) => ({ ...x, is_premium: e.target.checked }))} className="h-4 w-4 rounded accent-accent" />
                  <span className="text-sm text-ink">Premium topic</span>
                </label>
              </div>
            </div>
          )}

          <div className="border-t border-border px-6 py-4 flex justify-end gap-3 shrink-0">
            <Button variant="secondary" size="sm" onClick={onClose} disabled={saving}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={handleSave} disabled={saving || loading}>
              {saving ? 'Saving…' : mode === 'add' ? 'Create Topic' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>

      {showJsonBuilder && (
        <JSONBuilder
          value={f.animation_json}
          onChange={handleJsonBuilderSave}
          onClose={() => setShowJsonBuilder(false)}
        />
      )}
    </>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function TopicEditor() {
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterChapter, setFilterChapter] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [modal, setModal] = useState(null); // null | { mode:'add'|'edit', topicId? }
  const [confirm, setConfirm] = useState(null);

  async function load() {
    setLoading(true);
    const [subjRes, topicRes] = await Promise.all([
      getAllSubjects(),
      getAllTopics(filterChapter || null),
    ]);
    if (subjRes.error) toast.error(subjRes.error.message);
    else setSubjects(subjRes.data ?? []);
    if (topicRes.error) toast.error(topicRes.error.message);
    else setTopics(topicRes.data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, [filterChapter]);

  useEffect(() => {
    getAllChapters(filterSubject || null).then(({ data }) => setChapters(data ?? []));
  }, [filterSubject]);

  async function handleDelete(t) {
    const { error } = await deleteTopic(t.id);
    setConfirm(null);
    if (error) toast.error(error.message);
    else { toast.success('Topic deleted'); await load(); }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">Topics</h1>
          <p className="mt-0.5 text-sm text-ink-muted">Create and edit lesson topics with animations</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setModal({ mode: 'add' })}>
          <Plus className="h-4 w-4" /> New Topic
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <select
          value={filterSubject}
          onChange={(e) => { setFilterSubject(e.target.value); setFilterChapter(''); }}
          className="rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
        >
          <option value="">All Subjects</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>Class {s.class_level} — {s.name}</option>)}
        </select>
        <select
          value={filterChapter}
          onChange={(e) => setFilterChapter(e.target.value)}
          className="rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40"
        >
          <option value="">All Chapters</option>
          {chapters.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-surface shadow-soft overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-sm text-ink-muted">Loading…</div>
        ) : topics.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-sm text-ink-muted">No topics found.</p>
            <button type="button" onClick={() => setModal({ mode: 'add' })} className="mt-3 text-sm text-accent hover:underline">Create the first topic</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-canvas/60">
                  {['Title', 'Chapter', 'Type', 'Premium', 'Duration', ''].map((h) => (
                    <th key={h} className="text-left py-2.5 px-4 text-xs font-semibold text-ink-muted uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {topics.map((t, i) => (
                  <tr key={t.id} className={cn('border-b border-border/40 hover:bg-canvas/60 transition-colors', i % 2 === 1 ? 'bg-[#FBFAF7]' : '')}>
                    <td className="py-2.5 px-4">
                      <div>
                        <p className="font-medium text-ink">{t.title}</p>
                        {t.title_ur && <p className="text-[11px] text-ink-muted font-urdu" dir="rtl">{t.title_ur}</p>}
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-ink-muted text-xs">
                      {t.chapters?.title ?? '—'}
                      {t.chapters?.subjects && <span className="block text-[10px] opacity-60">{t.chapters.subjects.name}</span>}
                    </td>
                    <td className="py-2.5 px-4">
                      {t.animation_type ? (
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-ink/5 text-ink-muted">{t.animation_type}</span>
                      ) : '—'}
                    </td>
                    <td className="py-2.5 px-4">
                      {t.is_premium ? (
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-accent-warm/10 text-accent-warm">Premium</span>
                      ) : (
                        <span className="text-xs text-ink-muted">Free</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-ink-muted text-xs">{t.duration_secs}s</td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" onClick={() => setModal({ mode: 'edit', topicId: t.id })} className="p-1 text-ink-muted hover:text-ink hover:bg-canvas rounded-lg"><Pencil className="h-4 w-4" /></button>
                        <button type="button" onClick={() => setConfirm({ topic: t })} className="p-1 text-ink-muted hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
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
        <TopicModal
          key={`${modal.mode}-${modal.topicId || 'new'}`}
          mode={modal.mode}
          topicId={modal.topicId}
          subjects={subjects}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load(); }}
        />
      )}

      {confirm && (
        <ConfirmDialog
          message={`Delete "${confirm.topic.title}"? This cannot be undone.`}
          onConfirm={() => handleDelete(confirm.topic)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
