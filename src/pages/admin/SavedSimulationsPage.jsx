// ============================================================================
// pages/admin/SavedSimulationsPage.jsx
// ----------------------------------------------------------------------------
// Lists the admin's saved simulations from the existing `all_simulations` view.
// Search (topic), filter by class + subject, and delete. Cards route into the
// generator for editing in Phase F (click-to-load) — this page (Phase E) only
// lists, filters, and deletes. Matches the existing admin design system.
// ============================================================================

import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FlaskConical, Plus, Trash2, Search, Loader2, RefreshCw } from 'lucide-react';
import { toast } from '@/store/toastStore';
import { listSimulations, deleteSimulation, getSimulationById } from '@/lib/simulations/simulationsApi';
import { getAllSubjects } from '@/lib/queries/admin';
import { useSimGeneratorStore } from '@/store/simGeneratorStore';

function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return iso;
  }
}

export default function SavedSimulationsPage() {
  const [rows, setRows] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [opening, setOpening] = useState(null);
  const navigate = useNavigate();

  // Open a saved simulation inside the generator (no LLM call). If the generator
  // currently holds unsaved changes, confirm before replacing them.
  async function handleOpen(row) {
    const gen = useSimGeneratorStore.getState();
    const dirty = !!gen.generatedHtml && gen.generatedHtml !== gen.baselineHtml;
    if (dirty && !confirm('You have unsaved changes. Discard them and open this simulation?')) return;

    setOpening(row.sim_id);
    const { data, error } = await getSimulationById(row.sim_id);
    setOpening(null);
    if (error || !data) { toast.error('Couldn’t open this simulation.'); return; }

    gen.set({
      classLevel: data.class_level != null ? String(data.class_level) : '',
      subjectId: data.subject_id || '',
      chapterId: data.topics?.chapter_id || '',
      topicId: data.topic_id || '',
      generatedHtml: data.code_payload || '',
      baselineHtml: data.code_payload || '',
      generatedDescription: data.description || '',
      baselineDescription: data.description || '',
      savedId: data.id,
      loadedTopicLabel: data.topics?.title || row.topic || '',
      details: '',
      customPrompt: '',
      imageBase64: null,
      imageName: '',
    });
    navigate('/admin/simulations/new');
  }

  async function load() {
    setLoading(true);
    const { data, error } = await listSimulations();
    setLoading(false);
    if (error) { toast.error(`Couldn’t load simulations: ${error.message}`); return; }
    setRows(data);
  }

  useEffect(() => { load(); }, []);
  useEffect(() => { getAllSubjects().then(({ data }) => data && setSubjects(data)); }, []);

  const classLevels = useMemo(
    () => [...new Set(subjects.map((s) => s.class_level))].sort((a, b) => a - b),
    [subjects],
  );
  const subjectsForFilter = useMemo(
    () => (filterClass ? subjects.filter((s) => s.class_level === Number(filterClass)) : subjects),
    [subjects, filterClass],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (q && !String(r.topic || '').toLowerCase().includes(q)) return false;
      if (filterClass && Number(r.class_level) !== Number(filterClass)) return false;
      if (filterSubject && r.subject_id !== filterSubject) return false;
      return true;
    });
  }, [rows, search, filterClass, filterSubject]);

  async function handleDelete(row) {
    if (!confirm(`Delete the simulation for “${row.topic}”? This cannot be undone.`)) return;
    setDeleting(row.sim_id);
    const { error } = await deleteSimulation(row.sim_id);
    setDeleting(null);
    if (error) { toast.error(`Delete failed: ${error.message}`); return; }
    toast.success('Deleted.');
    setRows((rs) => rs.filter((r) => r.sim_id !== row.sim_id));
  }

  const SELECT = 'rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 disabled:opacity-50';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-ink">
            <FlaskConical className="h-6 w-6 text-accent" /> Saved Simulations
          </h1>
          <p className="mt-1 text-sm text-ink-muted">Your saved simulations. Search, filter, or delete them here.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={load}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-sm text-ink-muted hover:bg-canvas">
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
          <Link to="/admin/simulations/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-accent px-4 text-sm font-semibold text-white hover:bg-accent/90">
            <Plus className="h-4 w-4" /> Create simulation
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search topic…"
            className="w-full rounded-xl border border-border bg-canvas py-2 pl-9 pr-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40" />
        </div>
        <select className={SELECT} value={filterClass}
          onChange={(e) => { setFilterClass(e.target.value); setFilterSubject(''); }}>
          <option value="">All classes</option>
          {classLevels.map((c) => <option key={c} value={c}>Class {c}</option>)}
        </select>
        <select className={SELECT} value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)}>
          <option value="">All subjects</option>
          {subjectsForFilter.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center gap-2 py-20 text-sm text-ink-muted">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading…
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-border py-20 text-center text-sm text-ink-muted">
          No saved simulations yet.<br />
          <Link to="/admin/simulations/new" className="font-medium text-accent hover:underline">Create your first simulation.</Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-border py-16 text-center text-sm text-ink-muted">
          No simulations match your search / filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((row) => (
            <div key={row.sim_id}
              className="flex flex-col rounded-2xl border border-border bg-surface p-4 shadow-soft transition-colors hover:border-accent/40">
              <div className="flex items-start justify-between gap-2">
                <button type="button" onClick={() => handleOpen(row)} disabled={opening === row.sim_id}
                  title="Open in generator to edit" className="min-w-0 flex-1 text-left disabled:opacity-60">
                  <h3 className="truncate font-display text-sm font-semibold text-ink group-hover:text-accent">
                    {opening === row.sim_id && <Loader2 className="mr-1 inline h-3.5 w-3.5 animate-spin align-[-2px]" />}
                    {row.topic || 'Untitled topic'}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-ink-muted">
                    {row.subject || 'Subject'}{row.class_level ? ` · Class ${row.class_level}` : ''}
                  </p>
                </button>
                <button type="button" onClick={() => handleDelete(row)} title="Delete" disabled={deleting === row.sim_id}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-50">
                  {deleting === row.sim_id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-[11px] text-ink-muted">Last edited {fmtDate(row.updated_at || row.created_at)}</span>
                <span className={
                  'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ' +
                  (row.is_published ? 'bg-premium/10 text-premium' : 'bg-ink/5 text-ink-muted')
                }>
                  {row.is_published ? 'Published' : 'Draft'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}