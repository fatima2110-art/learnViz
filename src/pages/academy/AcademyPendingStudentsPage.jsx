import { useCallback, useEffect, useState } from 'react';
import { UserCheck, GraduationCap, Mail, Clock, RefreshCw, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { listPendingBatchStudents } from '@/lib/queries/academyBatch';
import { useLanguage } from '@/i18n/LanguageProvider';

// AcademyPendingStudentsPage
// ──────────────────────────
// Read-only list of students this academy submitted that are awaiting
// super_admin approval (approval_status='pending_payment'). The academy owner
// does NOT approve — super_admin is the gate — so there are no approve/reject
// actions here. RLS (academy_owner_select_students) scopes the query to this
// academy. Once approved, students + keys appear under My Students / Secret Keys.

export default function AcademyPendingStudentsPage() {
  const { t } = useLanguage();
  const academy   = useAuthStore((s) => s.academy);
  const academyId = academy?.id ?? null;

  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRows = useCallback(async () => {
    if (!academyId) return;
    setLoading(true);
    const { data, error } = await listPendingBatchStudents(academyId);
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3.5">
          <span
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white"
            style={{ background: 'linear-gradient(135deg, #E8956E, #F59E0B)' }}
          >
            <UserCheck className="h-5 w-5" />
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
              {t('pendingStudents.title')}
            </h1>
            <p className="text-[13px] text-ink-muted mt-0.5">
              {t('pendingStudents.subtitle')}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={fetchRows}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-display font-semibold text-ink hover:bg-ink/5 transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {t('pendingStudents.refresh')}
        </button>
      </div>

      {/* Info banner — super_admin is the gate */}
      <div className="flex items-center gap-2 rounded-xl border border-accent/20 bg-accent/5 px-4 py-3 text-xs text-ink-muted">
        <ShieldCheck className="h-4 w-4 shrink-0 text-accent" />
        {t('pendingStudents.gateNote')}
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
          <EmptyState t={t} />
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((s) => (
              <li key={s.id} className="px-5 py-4">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <p className="font-display text-sm font-semibold text-ink truncate">
                        {s.full_name ?? '—'}
                      </p>
                      {s.academy_class && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-premium/10 px-2 py-0.5 text-[10px] font-semibold text-premium">
                          <GraduationCap className="h-3 w-3" />
                          {t('pendingStudents.class')} {s.academy_class.grade}{s.academy_class.name ? ` · ${s.academy_class.name}` : ''}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                        <Clock className="h-3 w-3" />
                        {fmtDate(s.created_at)}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
                      {s.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5" /> {s.email}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Status badge — owner cannot act; super_admin gates */}
                  <span className="shrink-0 inline-flex items-center rounded-full bg-accent-warm/10 px-2.5 py-1 text-[10px] font-semibold text-accent-warm">
                    {t('pendingStudents.badge')}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ── helpers ────────────────────────────────────────────────────────────────

function SkeletonList() {
  return (
    <ul className="divide-y divide-border">
      {Array.from({ length: 3 }).map((_, i) => (
        <li key={i} className="px-5 py-4 animate-pulse">
          <div className="h-3 w-40 bg-border/70 rounded mb-2" />
          <div className="h-2 w-56 bg-border/50 rounded" />
        </li>
      ))}
    </ul>
  );
}

function EmptyState({ t }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 px-6 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-premium/10 text-premium">
        <UserCheck className="h-5 w-5" />
      </span>
      <p className="font-display text-sm font-semibold text-ink">{t('pendingStudents.emptyTitle')}</p>
      <p className="text-xs text-ink-muted max-w-xs">{t('pendingStudents.emptyHint')}</p>
    </div>
  );
}

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-PK', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}
