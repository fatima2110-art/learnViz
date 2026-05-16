import { motion } from 'framer-motion';
import { TrendingUp, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

export default function Progress() {
  const profile = useAuthStore((s) => s.profile);

  if (profile?.role === 'admin') {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🛡️</div>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#2D2B55', marginBottom: '8px' }}>
          Admin Account
        </h2>
        <p style={{ color: '#9CA3AF', fontSize: '14px', marginBottom: '24px' }}>
          Progress tracking is for students only. View student analytics from the admin panel.
        </p>
        <Link
          to="/admin"
          style={{
            background: '#F0EDFF',
            color: '#7B5EA7',
            padding: '10px 24px',
            borderRadius: '12px',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '13px',
            display: 'inline-block',
          }}
        >
          Go to Admin Panel →
        </Link>
      </div>
    );
  }

  return (
    <div>
      <header className="mb-8">
        <p className="text-xs uppercase tracking-[0.18em] text-accent font-medium">
          Progress
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Your learning, charted
        </h1>
        <p className="mt-2 text-base text-ink-muted">
          Streaks, completions, and time spent — all in one place.
        </p>
      </header>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-3xl border border-border bg-surface p-12 text-center"
      >
        <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 text-accent">
          <TrendingUp className="h-8 w-8" />
        </div>
        <h2 className="mt-6 font-display text-2xl font-semibold tracking-tight text-ink">
          Nothing to chart yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
          Your progress will appear here once you start watching topics.
          Pick a subject and watch your first animation to get the streak going.
        </p>
        <Link to="/dashboard" className="mt-6 inline-block">
          <Button variant="primary" size="md">
            <BookOpen className="h-4 w-4" /> Browse subjects
          </Button>
        </Link>
      </motion.section>
    </div>
  );
}
