import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { Logo } from '@/components/Logo';
import { AuthIllustration } from '@/components/auth/AuthIllustration';
import { cn } from '@/lib/cn';

const fadeInUp = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

const containerStagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.04 },
  },
};

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const profile = useAuthStore((s) => s.profile);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If super_admin is already signed in, redirect to /admin/dashboard
  useEffect(() => {
    if (profile?.role === 'super_admin') {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [profile?.role, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);

    const { signIn } = useAuthStore.getState();
    const { error: signInError } = await signIn(email.trim(), password);

    if (signInError) {
      setLoading(false);
      setError(signInError.message || 'Sign in failed. Check your email and password.');
      return;
    }

    // signIn already refreshed the session (profile + academy); read it back.
    const { profile: newProfile } = useAuthStore.getState();

    if (newProfile?.role !== 'super_admin') {
      // Not an admin — sign them out immediately
      await useAuthStore.getState().signOut();
      setLoading(false);
      setError('This entrance is for administrators only. Please use the regular sign-in page.');
      return;
    }

    setLoading(false);
    toast.success('Welcome, administrator!');
    navigate('/admin/dashboard', { replace: true });
  }

  return (
    <div className="min-h-screen flex bg-canvas">
      {/* Branding column — left on desktop */}
      <aside className="hidden lg:block lg:w-1/2 border-r border-border">
        <BrandingPanel />
      </aside>

      {/* Form column */}
      <main className="flex w-full lg:w-1/2 flex-col px-6 py-8 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between lg:hidden">
          <Logo variant="full" size="md" />
        </div>
        <Logo variant="full" size="lg" className="hidden lg:flex mb-8" />

        <motion.div
          variants={containerStagger}
          initial="hidden"
          animate="visible"
          className="mx-auto w-full max-w-md flex-1 flex flex-col justify-center py-10"
        >
          {/* Shield icon + heading */}
          <motion.div variants={fadeInUp} className="mb-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <Shield className="h-6 w-6" />
              </span>
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
                  Administrator
                </h1>
                <p className="text-xs text-ink-muted mt-1">
                  Restricted access
                </p>
              </div>
            </div>
          </motion.div>

          <motion.p
            variants={fadeInUp}
            className="text-sm text-ink-muted mb-8 leading-relaxed"
          >
            Sign in with your administrator credentials to manage the platform.
          </motion.p>

          {/* Form */}
          <motion.form variants={fadeInUp} onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-ink mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
                <input
                  id="admin-email"
                  type="email"
                  placeholder="admin@learnvis.pk"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full rounded-xl border border-border bg-canvas px-3.5 pl-10 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-ink mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
                <input
                  id="admin-password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full rounded-xl border border-border bg-canvas px-3.5 pl-10 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors"
                />
              </div>
            </div>

            {/* Error message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-accent-warm/30 bg-accent-warm/8 px-3.5 py-2.5 text-sm text-accent-warm"
              >
                {error}
              </motion.div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className={cn(
                'w-full rounded-xl px-4 py-2.5 font-display font-semibold text-white tracking-tight',
                'bg-accent hover:opacity-90 shadow-soft transition-all',
                'disabled:opacity-60 disabled:cursor-not-allowed',
              )}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </motion.form>

          {/* Footer */}
          <motion.div variants={fadeInUp} className="mt-8 pt-8 border-t border-border">
            <p className="text-xs text-ink-muted text-center">
              Not an administrator?{' '}
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="font-medium text-ink hover:text-accent transition-colors inline-flex items-center gap-1"
              >
                Use regular sign-in <ArrowRight className="h-3 w-3" />
              </button>
            </p>
          </motion.div>
        </motion.div>

        <footer className="mt-8 text-xs text-ink-muted text-center">
          © {new Date().getFullYear()} Code Nexus Ltd. · PTB Visual Learning
        </footer>
      </main>
    </div>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

function BrandingPanel() {
  return (
    <div className="relative h-full w-full overflow-hidden flex flex-col">
      <div className="flex-1 min-h-0">
        <AuthIllustration />
      </div>

      <div className="absolute top-12 left-12 right-12 z-10">
        <p className="font-display text-3xl leading-tight tracking-tight text-ink">
          Operations &amp; oversight.
        </p>
        <p className="font-display text-3xl leading-tight tracking-tight text-accent">
          Manage the platform.
        </p>
      </div>
    </div>
  );
}
