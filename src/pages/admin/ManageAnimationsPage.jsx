import { useEffect, useState } from 'react';
import {
  Clapperboard,
  Search,
  Eye,
  Check,
  Loader2,
  RefreshCw,
  Trash2,
  ExternalLink
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from '@/store/toastStore';
import { listAnimationsByTopic, publishAnimation } from '@/engine2/data/animationsApi';
import { AnimPlayer2 } from '@/engine2/renderer/AnimPlayer2';
import { ErrorBoundary } from '@/components/ErrorBoundary';

// Fallback shown if a single animation's spec is too broken to render — keeps
// the rest of the page alive instead of white-screening.
const PREVIEW_FALLBACK = (
  <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-border bg-canvas p-6 text-center text-sm text-ink-muted">
    This animation couldn’t be previewed — its saved data looks corrupted or is in an old format.
  </div>
);

export default function ManageAnimationsPage() {
  const [animations, setAnimations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterClass, setFilterClass] = useState('all');

  // Preview state
  const [previewSpec, setPreviewSpec] = useState(null);
  const [previewTitle, setPreviewTitle] = useState('');
  const [publishingId, setPublishingId] = useState(null);

  useEffect(() => {
    fetchAnimations();
  }, []);

  async function fetchAnimations() {
    setLoading(true);
    const { data, error } = await supabase
      .from('animations')
      .select('id, topic_id, spec, status, model, created_at, topic:topics(id, title, chapter:chapters(id, title, subject:subjects(id, name, class_level)))')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    setLoading(false);
    if (error) {
      toast.error(`Failed to load animations: ${error.message}`);
    } else {
      setAnimations(data ?? []);
      // Auto-select first one as preview if available
      if (data && data.length > 0 && !previewSpec) {
        setPreviewSpec(data[0].spec);
        setPreviewTitle(data[0].topic?.title ?? 'Animation');
      }
    }
  }

  async function handlePublish(rowId, topicId) {
    setPublishingId(rowId);
    const { error } = await publishAnimation(rowId, topicId);
    setPublishingId(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success('Animation published successfully');
    fetchAnimations();
  }

  async function handleDelete(id) {
    if (!confirm('Are you sure you want to delete this animation draft?')) return;
    const { error } = await supabase.from('animations').delete().eq('id', id);
    if (error) {
      toast.error(`Delete failed: ${error.message}`);
    } else {
      toast.success('Animation draft deleted.');
      if (previewSpec) {
        setPreviewSpec(null);
        setPreviewTitle('');
      }
      fetchAnimations();
    }
  }

  const filtered = animations.filter((anim) => {
    const title = (anim.topic?.title || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    const matchesSearch = title.includes(query);

    const classLevel = String(anim.topic?.chapter?.subject?.class_level || '');
    const matchesClass = filterClass === 'all' || classLevel === filterClass;

    return matchesSearch && matchesClass;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink flex items-center gap-2">
          <Clapperboard className="h-8 w-8 text-accent" /> Manage Animations
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Review, filter, preview, publish, and delete all generated visual animations across the platform.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Filterable list of all animations */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-surface border border-border rounded-2xl p-4 shadow-soft flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search animations by topic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-canvas text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>

            <div className="flex gap-2 w-full md:w-auto shrink-0 justify-end">
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="rounded-xl border border-slate-200 bg-canvas px-3 py-2 text-sm text-slate-700 focus:outline-none"
              >
                <option value="all">All Classes</option>
                <option value="9">Class 9</option>
                <option value="10">Class 10</option>
                <option value="11">Class 11</option>
                <option value="12">Class 12</option>
              </select>

              <button
                type="button"
                onClick={fetchAnimations}
                className="p-2.5 rounded-xl border border-slate-200 bg-surface hover:bg-canvas transition-colors"
                title="Refresh animations list"
              >
                <RefreshCw className="h-4 w-4 text-slate-600" />
              </button>
            </div>
          </div>

          <div className="bg-surface border border-border rounded-2xl p-6 shadow-soft space-y-4">
            {loading ? (
              <div className="py-20 flex justify-center text-slate-400 text-sm gap-2">
                <Loader2 className="h-5 w-5 animate-spin" /> Loading animations database...
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-20 text-center text-slate-400 text-sm border-2 border-dashed border-border rounded-xl">
                No animations found. Open the Engine console to generate one.
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((anim) => {
                  const isSelected = previewTitle === anim.topic?.title;
                  const isPublished = anim.status === 'published';
                  return (
                    <div
                      key={anim.id}
                      className={`flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl border transition-all ${
                        isSelected
                          ? 'bg-accent/5 border-accent shadow-sm'
                          : 'bg-canvas border-border hover:border-accent/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1 pr-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            isPublished ? 'bg-premium/10 text-premium' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {anim.status || 'draft'}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Class {anim.topic?.chapter?.subject?.class_level || 'N/A'} • {anim.topic?.chapter?.subject?.name || 'N/A'}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 mt-1">
                          {anim.topic?.title || 'Unknown Topic'}
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          ID: {anim.id.slice(0, 8)}... • Model: {anim.model || 'N/A'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 mt-3 md:mt-0 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewSpec(anim.spec);
                            setPreviewTitle(anim.topic?.title || 'Animation');
                          }}
                          className="inline-flex h-9 items-center gap-1.5 px-3 rounded-lg border border-border bg-surface text-xs font-semibold text-slate-700 hover:bg-canvas transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" /> Preview
                        </button>

                        <button
                          type="button"
                          disabled={publishingId === anim.id || isPublished}
                          onClick={() => handlePublish(anim.id, anim.topic_id)}
                          className={`inline-flex h-9 items-center gap-1.5 px-3.5 rounded-lg text-xs font-semibold transition-all ${
                            isPublished
                              ? 'bg-premium/10 text-premium border border-premium/20 cursor-default'
                              : 'bg-accent text-white hover:bg-accent/90 disabled:opacity-50'
                          }`}
                        >
                          {publishingId === anim.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : isPublished ? (
                            <>
                              <Check className="h-3.5 w-3.5" /> Published
                            </>
                          ) : (
                            'Publish'
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(anim.id)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                          title="Delete animation draft"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live Student Preview Player */}
        <div className="bg-surface border border-border rounded-2xl p-6 shadow-soft space-y-4 h-fit">
          <h3 className="font-display text-lg font-bold text-ink border-b border-border pb-2">
            Student Preview Player
          </h3>

          {previewSpec ? (
            <div className="space-y-4">
              <div className="aspect-video w-full rounded-xl overflow-hidden border border-border bg-canvas shadow-inner">
                <ErrorBoundary key={previewTitle} fallback={PREVIEW_FALLBACK}>
                  <AnimPlayer2 spec={previewSpec} />
                </ErrorBoundary>
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800">{previewTitle}</h4>
                <p className="text-xs text-slate-500 mt-1">
                  This player renders exactly what students see in their LearnVis portal. Use it to check narration, animations, and coordinates.
                </p>
              </div>
            </div>
          ) : (
            <div className="py-20 text-center text-slate-400 text-sm border-2 border-dashed border-border rounded-xl">
              Select an animation from the roster on the left to preview it.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
