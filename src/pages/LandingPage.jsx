import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/Logo';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo />
        <nav className="flex items-center gap-2">
          <Link to="/pricing" className="hidden sm:inline-block px-3 py-2 text-sm text-ink-muted hover:text-ink">
            Pricing
          </Link>
          <Link to="/login">
            <Button variant="ghost" size="sm">Sign in</Button>
          </Link>
          <Link to="/register">
            <Button variant="primary" size="sm">Get started</Button>
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-24 text-center">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs uppercase tracking-[0.18em] text-ink-muted"
        >
          <Sparkles className="h-3.5 w-3.5 text-accent-warm" /> Punjab Textbook Board · Class 9–12
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="mt-6 font-display text-5xl font-semibold tracking-tight text-ink sm:text-6xl"
        >
          Visual learning that <span className="text-accent">sticks</span>.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto mt-5 max-w-xl text-lg text-ink-muted"
        >
          Animations for chemistry reactions, math proofs, and physics simulations — built around
          your exact PTB syllabus.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-10 flex items-center justify-center gap-3"
        >
          <Link to="/register">
            <Button variant="primary" size="lg">
              Create free account <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link to="/pricing">
            <Button variant="secondary" size="lg">See plans</Button>
          </Link>
        </motion.div>
        <p className="mt-16 text-sm text-ink-muted">Phase 1 placeholder · full landing page lands in Week 6.</p>
      </main>
    </div>
  );
}
