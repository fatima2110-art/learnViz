import { Link } from 'react-router-dom';
import { ArrowLeft, UserCheck } from 'lucide-react';
import PendingStudentsList from '@/components/admin/PendingStudentsList';

export default function PendingStudentsPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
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
              background: '#FFF5F0',
              color: '#E8956E',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1.5px solid #FFD8C8',
            }}
          >
            <UserCheck size={20} />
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
              Pending Student Approvals
            </h1>
            <p style={{ marginTop: '2px', fontSize: '13px', color: '#8B89A8' }}>
              Individual students waiting for super-admin review.
              Academy-enrolled students do not appear here.
            </p>
          </div>
        </div>
      </div>

      {/* Full queue */}
      <div
        style={{
          background: 'white',
          border: '1.5px solid #EDEDF5',
          borderRadius: '16px',
          overflow: 'hidden',
        }}
      >
        <PendingStudentsList limit={null} showBulkActions />
      </div>
    </div>
  );
}
