import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function AdminPlaceholder() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-border bg-surface/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo />
          <Badge variant="warm">Admin</Badge>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-20 text-center">
        <Shield className="mx-auto mb-6 h-12 w-12 text-accent-warm" strokeWidth={1.4} />
        <h1 className="font-display text-4xl font-semibold tracking-tight text-ink">
          Admin panel
        </h1>
        <p className="mt-3 max-w-xl mx-auto text-ink-muted">
          Topic CRUD, user management, and analytics arrive in Phase 5. For now this route
          confirms the admin gate works — only users with <code className="font-mono text-sm">role = 'admin'</code> can reach it.
        </p>
        <div className="mt-8">
          <Link to="/dashboard">
            <Button variant="secondary">Back to dashboard</Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
