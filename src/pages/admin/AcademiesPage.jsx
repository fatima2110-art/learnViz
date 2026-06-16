import { useState } from 'react';
import { Building2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import RecentAcademies from '@/components/admin/RecentAcademies';
import { cn } from '@/lib/cn';

// Academies — interim list page.
// Full academy management (edit, browse classes, see students) ships in a
// later step. For now this lists every academy with the same suspend /
// reactivate affordances the dashboard preview offers.
export default function AcademiesPage() {
  const [statusTab, setStatusTab] = useState('active');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <Link
          to="/admin/dashboard"
          className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-accent transition-colors mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to dashboard
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '14px',
              background: '#F0F8FF',
              color: '#4A90C4',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1.5px solid #C0DCFF',
            }}
          >
            <Building2 size={20} />
          </span>
          <div>
            <h1
              style={{
                fontFamily: 'Space Grotesk, sans-serif',
                fontSize: '24px',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: '#1A1A2E',
              }}
            >
              Academies
            </h1>
            <p style={{ marginTop: '2px', fontSize: '13px', color: '#8B89A8' }}>
              All academies on the platform. Full management UI is on the way.
            </p>
          </div>
        </div>
      </div>

      {/* Approval-status tabs — reuse the ApprovalQueue green/warm palette */}
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => setStatusTab('active')}
          className={cn(
            'px-3 py-1.5 rounded-full text-xs font-display font-semibold transition-colors',
            statusTab === 'active'
              ? 'bg-premium text-white shadow-soft'
              : 'bg-ink/5 text-ink-muted hover:text-ink',
          )}
        >
          Active
        </button>
        <button
          type="button"
          onClick={() => setStatusTab('rejected')}
          className={cn(
            'px-3 py-1.5 rounded-full text-xs font-display font-semibold transition-colors',
            statusTab === 'rejected'
              ? 'bg-accent-warm text-white shadow-soft'
              : 'bg-ink/5 text-ink-muted hover:text-ink',
          )}
        >
          Rejected
        </button>
      </div>

      <div
        style={{
          background: 'white',
          border: '1.5px solid #EDEDF5',
          borderRadius: '16px',
          overflow: 'hidden',
        }}
      >
        <RecentAcademies limit={100} approvalStatus={statusTab} />
      </div>
    </div>
  );
}
