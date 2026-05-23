import { Building2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import RecentAcademies from '@/components/admin/RecentAcademies';

// Academies — interim list page.
// Full academy management (edit, browse classes, see students) ships in a
// later step. For now this lists every academy with the same suspend /
// reactivate affordances the dashboard preview offers.
export default function AcademiesPage() {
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

      <div
        style={{
          background: 'white',
          border: '1.5px solid #EDEDF5',
          borderRadius: '16px',
          overflow: 'hidden',
        }}
      >
        <RecentAcademies limit={100} />
      </div>
    </div>
  );
}
