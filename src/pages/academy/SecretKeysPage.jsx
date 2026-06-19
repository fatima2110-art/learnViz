import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  KeyRound, GraduationCap, Eye, EyeOff, Copy, Check, RefreshCw, Search,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { listBatchStudents } from '@/lib/queries/academyBatch';
import { useLanguage } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/cn';

// SecretKeysPage
// ──────────────
// Credential roster for the academy owner: every APPROVED student and their
// secret key (issued by super_admin approval via approve_batch). Masked with a
// reveal toggle + copy button. RLS lets the owner read keys linked to their
// academy (academy_owner_manage_secret_keys). Keys are stored raw-16 and shown
// dashed XXXX-XXXX-XXXX-XXXX.

function formatKey(raw) {
  if (!raw) return null;
  return raw.replace(/(.{4})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4');
}

export default function SecretKeysPage() {
  const { t } = useLanguage();
  const academy   = useAuthStore((s) => s.academy);
  const academyId = academy?.id ?? null;

  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery]     = useState('');

  const fetchRows = useCallback(async () => {
    if (!academyId) return;
    setLoading(true);
    const { data, error } = await listBatchStudents(academyId);
    if (error) {
      toast.error(error.message);
      setRows([]);
    } else {
      // Only approved students that actually have a key issued.
      setRows(data.filter((s) => s.approval_status === 'active' && s.secret_key));
    }
    setLoading(false);
  }, [academyId]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (s) =>
        s.full_name?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q),
    );
  }, [rows, query]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3.5">
          <span
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white"
            style={{ background: 'linear-gradient(135deg, #7B5EA7, #A78BFA)' }}
          >
            <KeyRound className="h-5 w-5" />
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
              {t('secretKeys.title')}
            </h1>
            <p className="text-[13px] text-ink-muted mt-0.5">{t('secretKeys.subtitle')}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={fetchRows}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-display font-semibold text-ink hover:bg-ink/5 transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {t('secretKeys.refresh')}
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('secretKeys.searchPlaceholder')}
          className="w-full rounded-xl border border-border bg-canvas py-2.5 pl-9 pr-3.5 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
        />
      </div>

      {/* Table */}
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
        ) : filtered.length === 0 ? (
          <EmptyState t={t} hasQuery={!!query.trim()} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-ink-muted border-b border-border">
                  <th className="px-5 py-2.5 font-semibold">{t('secretKeys.colName')}</th>
                  <th className="px-5 py-2.5 font-semibold">{t('secretKeys.colClass')}</th>
                  <th className="px-5 py-2.5 font-semibold">{t('secretKeys.colKey')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-canvas/60 transition-colors">
                    <td className="px-5 py-3 align-top">
                      <p className="font-display font-semibold text-ink">{s.full_name ?? '—'}</p>
                      {s.email && <p className="text-[11px] text-ink-muted mt-0.5">{s.email}</p>}
                    </td>
                    <td className="px-5 py-3 align-top">
                      {s.class ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-premium/10 px-2 py-0.5 text-[10px] font-semibold text-premium">
                          <GraduationCap className="h-3 w-3" />
                          {t('secretKeys.class')} {s.class.grade}{s.class.name ? ` · ${s.class.name}` : ''}
                        </span>
                      ) : (
                        <span className="text-xs text-ink-muted">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3 align-top">
                      <SecretKeyCell t={t} secretKey={s.secret_key} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function SecretKeyCell({ t, secretKey }) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const formatted = formatKey(secretKey);

  function copy() {
    navigator.clipboard?.writeText(formatted)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      })
      .catch(() => toast.error(t('secretKeys.copyFailed')));
  }

  return (
    <div className="inline-flex items-center gap-1.5">
      <code className="rounded-lg bg-canvas border border-border px-2.5 py-1 font-mono text-xs text-ink tracking-tight">
        {revealed ? formatted : '••••-••••-••••-••••'}
      </code>
      <button
        type="button"
        onClick={() => setRevealed((v) => !v)}
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-ink/5 transition-colors"
        aria-label={revealed ? t('secretKeys.hide') : t('secretKeys.reveal')}
        title={revealed ? t('secretKeys.hide') : t('secretKeys.reveal')}
      >
        {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
      </button>
      <button
        type="button"
        onClick={copy}
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-ink-muted hover:text-premium hover:bg-premium/10 transition-colors"
        aria-label={t('secretKeys.copy')}
        title={t('secretKeys.copy')}
      >
        {copied ? <Check className="h-3.5 w-3.5 text-premium" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}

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

function EmptyState({ t, hasQuery }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 px-6 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-premium/10 text-premium">
        <KeyRound className="h-5 w-5" />
      </span>
      <p className="font-display text-sm font-semibold text-ink">
        {hasQuery ? t('secretKeys.noMatch') : t('secretKeys.emptyTitle')}
      </p>
      <p className="text-xs text-ink-muted max-w-xs">
        {hasQuery ? t('secretKeys.noMatchHint') : t('secretKeys.emptyHint')}
      </p>
    </div>
  );
}
