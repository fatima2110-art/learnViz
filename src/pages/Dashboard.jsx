import { motion } from 'framer-motion';
import { LogOut, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Logo } from '@/components/Logo';

export default function Dashboard() {
  const profile = useAuthStore((s) => s.profile);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const isPremium = useAuthStore((s) => s.isPremium);
  const signOut = useAuthStore((s) => s.signOut);

  async function handleSignOut() {
    const { error } = await signOut();
    if (error) toast.error(error.message);
    else toast.success('Signed out.');
  }

  const firstName = profile?.full_name?.split(' ')[0] ?? 'there';

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-border bg-surface/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo />
          <div className="flex items-center gap-3">
            {isAdmin && <Badge variant="warm">Admin</Badge>}
            {isPremium && <Badge variant="premium">Premium</Badge>}
            <Button variant="secondary" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="mb-2 inline-flex items-center gap-1.5 text-sm uppercase tracking-[0.18em] text-ink-muted">
            <Sparkles className="h-4 w-4 text-accent-warm" /> Dashboard
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            Welcome, {firstName}
            {profile?.class_level ? (
              <span className="text-ink-muted"> · Class {profile.class_level}</span>
            ) : null}
          </h1>
          <p className="mt-3 max-w-xl text-lg text-ink-muted">
            Your subjects, chapters, and animation library will appear here. We’ll wire up the
            full dashboard in Phase 5 — for now, this just confirms auth is working end-to-end.
          </p>
        </motion.div>
      </main>
    </div>
  );
}
