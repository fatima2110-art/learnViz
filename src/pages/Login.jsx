import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/store/toastStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { FieldError } from '@/components/ui/FieldError';
import { AuthLayout, authItemVariants } from '@/components/auth/AuthLayout';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const signIn = useAuthStore((s) => s.signIn);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const requestedRedirect = location.state?.from?.pathname || null;

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError(null);

    if (!email.trim() || !password) {
      setFormError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    const { error } = await signIn(email.trim(), password);
    setSubmitting(false);

    if (error) {
      setFormError(error.message || 'Sign in failed. Please try again.');
      return;
    }

    toast.success('Welcome back!');
    const { isAdmin } = useAuthStore.getState();
    const target = requestedRedirect ?? (isAdmin ? '/admin' : '/dashboard');
    navigate(target, { replace: true });
  }

  return (
    <AuthLayout>
      <motion.header variants={authItemVariants} className="mb-10">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-ink">
          Welcome back
        </h1>
        <p className="mt-2 text-base text-ink-muted">Sign in to continue learning.</p>
      </motion.header>

      <motion.form variants={authItemVariants} onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink">
            Email
          </label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
            error={!!formError}
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-medium text-ink">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-sm text-accent hover:underline underline-offset-2"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            error={!!formError}
          />
          <FieldError message={formError} />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={submitting}
        >
          {submitting ? <Spinner size="sm" className="border-white/30 border-t-white" /> : 'Sign in'}
        </Button>
      </motion.form>

      <motion.p variants={authItemVariants} className="mt-8 text-sm text-ink-muted">
        New here?{' '}
        <Link
          to="/register"
          className="inline-flex items-center gap-1 font-medium text-ink hover:text-accent transition-colors"
        >
          Create account <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </motion.p>
    </AuthLayout>
  );
}
