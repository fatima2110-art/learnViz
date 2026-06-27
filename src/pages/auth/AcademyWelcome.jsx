import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Users, BookOpen, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Logo } from '@/components/Logo';

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.15 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

const STEPS = [
  {
    icon: Users,
    title: 'Add your classes',
    body: 'Create class groups for each grade you teach. Students will be assigned to a class when they join.',
  },
  {
    icon: BookOpen,
    title: 'Generate secret keys',
    body: 'Each student receives a 16-character secret key to sign in — no email address needed.',
  },
  {
    icon: Sparkles,
    title: 'Students start learning',
    body: 'The moment a student enters their key, they land straight into the PTB curriculum.',
  },
];

export default function AcademyWelcome() {
  const navigate = useNavigate();
  const profile = useAuthStore((s) => s.profile);
  const academy = useAuthStore((s) => s.academy);

  // Guard: redirect away if not an academy owner (direct navigation attempt)
  useEffect(() => {
    if (profile && profile.role !== 'academy_owner') {
      navigate('/dashboard', { replace: true });
    }
  }, [profile, navigate]);

  const academyName = academy?.name ?? 'Your Academy';
  const ownerName   = profile?.full_name?.split(' ')[0] ?? 'there';

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center px-6 py-16">
      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="w-full max-w-lg"
      >
        {/* Logo */}
        <motion.div variants={item} className="flex justify-center mb-10">
          <Logo variant="full" size="lg" />
        </motion.div>

        {/* Greeting */}
        <motion.div variants={item} className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-premium bg-premium/10 mb-6">
            Academy registered
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
            Welcome, {ownerName}!
          </h1>
          <p className="mt-3 text-base text-ink-muted">
            <span className="font-medium text-ink">{academyName}</span> is live on LearnVis.
            Here's how to get your students started.
          </p>
        </motion.div>

        {/* Steps */}
        <motion.ol variants={item} className="space-y-4 mb-10">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <li
                key={step.title}
                className="flex gap-4 rounded-2xl border border-border bg-surface p-5 shadow-soft"
              >
                <span className="shrink-0 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold text-ink">
                    {i + 1}. {step.title}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-muted">{step.body}</p>
                </div>
              </li>
            );
          })}
        </motion.ol>

        {/* CTA */}
        <motion.div variants={item}>
          <button
            type="button"
            onClick={() => navigate('/academy/dashboard', { replace: true })}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-3.5 font-display text-base font-semibold text-white shadow-soft hover:shadow-lift transition-all duration-200"
          >
            Go to dashboard <ArrowRight className="h-4.5 w-4.5" />
          </button>
        </motion.div>

        <motion.p variants={item} className="mt-8 text-center text-xs text-ink-muted">
          © {new Date().getFullYear()} Code Nexus Ltd. · PTB Visual Learning
        </motion.p>
      </motion.div>
    </div>
  );
}
