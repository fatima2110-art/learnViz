import { useCallback, useEffect, useState } from 'react';
import { GraduationCap, Check, X, Inbox } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from '@/store/toastStore';

const STATUS_TABS = [
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
];

function StatusPill({ status }) {
  const palette = {
    pending:  { bg: '#FFF8E8', text: '#92400E', border: '#FFE9A0', label: 'Pending' },
    approved: { bg: '#EDFFF5', text: '#276649', border: '#B8EDCF', label: 'Approved' },
    rejected: { bg: '#FFF0F0', text: '#C04040', border: '#FFD0D0', label: 'Rejected' },
  }[status] ?? { bg: '#F3F4F6', text: '#6B7280', border: '#E5E7EB', label: status };
  return (
    <span
      style={{
        background: palette.bg,
        color: palette.text,
        border: `1px solid ${palette.border}`,
        fontSize: '11px',
        fontWeight: 700,
        padding: '3px 10px',
        borderRadius: '999px',
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
        flexShrink: 0,
      }}
    >
      {palette.label}
    </span>
  );
}

function RequestCard({ req, onApprove, onReject, working }) {
  return (
    <div
      style={{
        background: 'white',
        border: '1.5px solid #EDEDF5',
        borderRadius: '14px',
        padding: '16px 20px',
        marginBottom: '10px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        flexWrap: 'wrap',
      }}
    >
      <div style={{ flex: 1, minWidth: '220px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '4px',
          }}
        >
          <div style={{ fontWeight: 700, color: '#1A1A2E', fontSize: '14px' }}>
            {req.users?.full_name ?? 'Unknown student'}
          </div>
          <StatusPill status={req.status} />
        </div>
        <div style={{ fontSize: '12px', color: '#9CA3AF' }}>{req.users?.email}</div>
        <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '4px' }}>
          Class {req.current_grade} → Class {req.requested_grade}
          {req.reason && (
            <>
              {' · '}
              <span style={{ color: '#1A1A2E' }}>"{req.reason}"</span>
            </>
          )}
        </div>
        <div style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '4px' }}>
          {new Date(req.created_at).toLocaleDateString('en-PK', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
          {req.resolved_at && (
            <>
              {' · resolved '}
              {new Date(req.resolved_at).toLocaleDateString('en-PK', {
                day: 'numeric',
                month: 'short',
              })}
            </>
          )}
          {req.admin_note && (
            <>
              {' · note: '}
              <span style={{ color: '#6B7280' }}>{req.admin_note}</span>
            </>
          )}
        </div>
      </div>

      {req.status === 'pending' && (
        <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => onApprove(req)}
            disabled={working}
            style={{
              background: '#EDFFF5',
              color: '#276649',
              border: '1.5px solid #B8EDCF',
              borderRadius: '8px',
              padding: '7px 14px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: working ? 'wait' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              opacity: working ? 0.6 : 1,
            }}
          >
            <Check className="h-3.5 w-3.5" /> Approve
          </button>
          <button
            type="button"
            onClick={() => onReject(req)}
            disabled={working}
            style={{
              background: '#FFF0F0',
              color: '#C04040',
              border: '1.5px solid #FFD0D0',
              borderRadius: '8px',
              padding: '7px 14px',
              fontSize: '12px',
              fontWeight: 700,
              cursor: working ? 'wait' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              opacity: working ? 0.6 : 1,
            }}
          >
            <X className="h-3.5 w-3.5" /> Reject
          </button>
        </div>
      )}
    </div>
  );
}

export default function GradeRequests() {
  const [status, setStatus] = useState('pending');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 });

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    const [listRes, countsRes] = await Promise.all([
      supabase
        .from('grade_change_requests')
        .select('*, users(id, full_name, email, class_level)')
        .eq('status', status)
        .order('created_at', { ascending: status === 'pending' }),
      supabase
        .from('grade_change_requests')
        .select('status'),
    ]);

    if (listRes.error) {
      console.error('[admin/grade-requests] fetch failed:', listRes.error.message);
      toast.error(listRes.error.message);
    } else {
      setRequests(listRes.data ?? []);
    }

    if (!countsRes.error && countsRes.data) {
      const next = { pending: 0, approved: 0, rejected: 0 };
      for (const r of countsRes.data) {
        if (r.status in next) next[r.status] += 1;
      }
      setCounts(next);
    }

    setLoading(false);
  }, [status]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  async function handleApprove(req) {
    setWorking(true);
    const { error: userError } = await supabase
      .from('users')
      .update({ class_level: req.requested_grade })
      .eq('id', req.user_id);

    if (userError) {
      setWorking(false);
      toast.error(userError.message);
      return;
    }

    const { error: reqError } = await supabase
      .from('grade_change_requests')
      .update({
        status: 'approved',
        resolved_at: new Date().toISOString(),
      })
      .eq('id', req.id);

    setWorking(false);
    if (reqError) {
      toast.error(reqError.message);
      return;
    }
    toast.success(`Grade updated for ${req.users?.full_name ?? 'student'}`);
    fetchRequests();
  }

  async function handleReject(req) {
    // eslint-disable-next-line no-alert
    const note = window.prompt('Rejection reason (shown to student, optional):');
    if (note === null) return; // user cancelled the prompt
    setWorking(true);
    const { error } = await supabase
      .from('grade_change_requests')
      .update({
        status: 'rejected',
        admin_note: note?.trim() || null,
        resolved_at: new Date().toISOString(),
      })
      .eq('id', req.id);
    setWorking(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success('Request rejected.');
    fetchRequests();
  }

  return (
    <div>
      <header className="mb-6">
        <div className="flex items-center gap-3">
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: '#F0EDFF',
              color: '#7B5EA7',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
              Grade Change Requests
            </h1>
            <p className="text-sm text-ink-muted">
              Review and approve student requests to change their class level.
            </p>
          </div>
        </div>
      </header>

      <div
        role="tablist"
        style={{
          display: 'inline-flex',
          gap: '4px',
          padding: '4px',
          background: '#F3F4F6',
          borderRadius: '12px',
          marginBottom: '20px',
        }}
      >
        {STATUS_TABS.map((tab) => {
          const active = tab.id === status;
          const count = counts[tab.id];
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatus(tab.id)}
              style={{
                background: active ? 'white' : 'transparent',
                color: active ? '#1A1A2E' : '#6B7280',
                border: 'none',
                borderRadius: '8px',
                padding: '6px 14px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: active ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              {tab.label}
              <span
                style={{
                  background: active ? '#F0EDFF' : '#E5E7EB',
                  color: active ? '#7B5EA7' : '#6B7280',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '1px 7px',
                  borderRadius: '999px',
                  minWidth: '20px',
                  textAlign: 'center',
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div
          style={{
            background: 'white',
            border: '1.5px solid #EDEDF5',
            borderRadius: '14px',
            padding: '40px',
            textAlign: 'center',
            color: '#9CA3AF',
            fontSize: '14px',
          }}
        >
          Loading…
        </div>
      ) : requests.length === 0 ? (
        <div
          style={{
            background: 'white',
            border: '1.5px solid #EDEDF5',
            borderRadius: '14px',
            padding: '48px',
            textAlign: 'center',
          }}
        >
          <Inbox className="h-10 w-10 mx-auto text-ink-muted/40" />
          <p style={{ color: '#9CA3AF', fontSize: '14px', marginTop: '12px' }}>
            No {status} requests.
          </p>
        </div>
      ) : (
        requests.map((req) => (
          <RequestCard
            key={req.id}
            req={req}
            onApprove={handleApprove}
            onReject={handleReject}
            working={working}
          />
        ))
      )}
    </div>
  );
}
