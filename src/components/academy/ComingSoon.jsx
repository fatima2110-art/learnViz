import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';

// ComingSoon
// ──────────
// Shared placeholder for academy sub-pages whose UI is shipping in a later
// step. Renders inside AcademyLayout so the sidebar stays consistent.
export default function ComingSoon({ icon: Icon, title, description, accent = '#0F766E' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <Link
          to="/academy/dashboard"
          className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-accent transition-colors mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to dashboard
        </Link>

        <div className="flex items-center gap-3.5">
          <span
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white"
            style={{ background: accent }}
          >
            <Icon className="h-5 w-5" />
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
              {title}
            </h1>
            <p className="text-[13px] text-ink-muted mt-0.5">{description}</p>
          </div>
        </div>
      </div>

      <div
        style={{
          background: 'white',
          border: '1.5px solid #EDEDF5',
          borderRadius: '16px',
        }}
        className="flex flex-col items-center justify-center gap-3 py-16 px-6 text-center"
      >
        <span
          className="inline-flex h-14 w-14 items-center justify-center rounded-2xl text-white"
          style={{ background: accent }}
        >
          <Sparkles className="h-6 w-6" />
        </span>
        <p className="font-display text-base font-semibold text-ink">
          Coming soon
        </p>
        <p className="text-sm text-ink-muted max-w-sm leading-relaxed">
          This area is on the roadmap. Check back after the next release —
          we'll have it ready for you.
        </p>
      </div>
    </div>
  );
}
