import { useEffect, useRef, useState } from 'react';
import { FlaskConical, Plus, Trash2, RefreshCw, Loader2, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from '@/store/toastStore';
import { cn } from '@/lib/cn';
import { getGeneratedSims, deleteGeneratedSim } from '@/lib/simulations/registry';
import { SandboxedModelRunner } from '@/lib/simulations/SandboxedModelRunner';
import { GenericSimulationRenderer } from '@/simulations/components/GenericSimulationRenderer';

function fmtDate(iso) {
  try { return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); }
  catch { return iso; }
}

// Admin page: browse, preview, and delete AI-generated simulations that were
// approved and saved from the "Create a Simulation" flow.
export default function ManageSimulationsPage() {
  const [sims, setSims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [previewSnapshot, setPreviewSnapshot] = useState(null);
  const [previewError, setPreviewError] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const runnerRef = useRef(null);

  useEffect(() => () => runnerRef.current?.terminate(), []);

  async function load() {
    setLoading(true);
    const { data, error } = await getGeneratedSims();
    setLoading(false);
    if (error) { toast.error(`Couldn’t load simulations: ${error.message}`); return; }
    setSims(data);
  }
  useEffect(() => { load(); }, []);

  async function preview(sim) {
    setSelected(sim);
    setPreviewError(null);
    setPreviewSnapshot(null);
    runnerRef.current?.terminate();
    runnerRef.current = null;
    try {
      const runner = new SandboxedModelRunner();
      await runner.init(sim.model_code, { config: {} });
      const snap = await runner.tick(0);
      runnerRef.current = runner;
      setPreviewSnapshot(snap);
    } catch (e) {
      setPreviewError(e.message);
    }
  }

  async function handleDelete(sim) {
    if (!confirm(`Delete “${sim.label}”? Any topic using it will be unlinked.`)) return;
    setDeleting(sim.sim_key);
    const { error } = await deleteGeneratedSim(sim.sim_key);
    setDeleting(null);
    if (error) { toast.error(`Delete failed: ${error.message}`); return; }
    toast.success(`Deleted “${sim.label}”.`);
    if (selected?.sim_key === sim.sim_key) {
      runnerRef.current?.terminate();
      runnerRef.current = null;
      setSelected(null);
      setPreviewSnapshot(null);
    }
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-3xl font-bold tracking-tight text-ink">
            <FlaskConical className="h-8 w-8 text-accent" /> Simulations
          </h1>
          <p className="mt-1 text-sm text-ink-muted">Your saved, AI-generated simulations. Preview or delete them here.</p>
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* List */}
        <div className="space-y-3 lg:col-span-1">
          {loading ? (
            <div className="flex justify-center gap-2 py-16 text-sm text-ink-muted">
              <Loader2 className="h-5 w-5 animate-spin" /> Loading…
            </div>
          ) : sims.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-border py-16 text-center text-sm text-ink-muted">
              No saved simulations yet.<br />
              <Link to="/admin/simulations/new" className="text-accent hover:underline">Create your first one.</Link>
            </div>
          ) : (
            sims.map((sim) => (
              <div key={sim.sim_key}
                className={cn('rounded-2xl border bg-surface p-4 shadow-soft transition-all',
                  selected?.sim_key === sim.sim_key ? 'border-accent' : 'border-border hover:border-accent/40')}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-sm font-semibold text-ink">{sim.label}</h3>
                    <p className="truncate font-mono text-xs text-ink-muted">{sim.sim_key}</p>
                    <p className="mt-1 text-[11px] text-ink-muted">Saved {fmtDate(sim.created_at)}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button type="button" onClick={() => preview(sim)} title="Preview"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-ink-muted hover:bg-canvas">
                      <Eye className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => handleDelete(sim)} title="Delete" disabled={deleting === sim.sim_key}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-50">
                      {deleting === sim.sim_key ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Preview */}
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft lg:col-span-2">
          <h3 className="mb-3 border-b border-border pb-2 font-display text-lg font-bold text-ink">Preview</h3>
          {previewError ? (
            <div className="py-16 text-center text-sm text-red-600">Couldn’t run this simulation: {previewError}</div>
          ) : !selected ? (
            <div className="rounded-xl border-2 border-dashed border-border py-16 text-center text-sm text-ink-muted">
              Select a simulation to preview it.
            </div>
          ) : !previewSnapshot ? (
            <div className="flex justify-center gap-2 py-16 text-sm text-ink-muted">
              <Loader2 className="h-5 w-5 animate-spin" /> Loading preview…
            </div>
          ) : (
            <>
              <p className="mb-3 font-display text-sm font-semibold text-ink">{selected.label}</p>
              <GenericSimulationRenderer
                key={selected.sim_key}
                runner={runnerRef.current}
                initialSnapshot={previewSnapshot}
                onError={(e) => setPreviewError(e.message)}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
