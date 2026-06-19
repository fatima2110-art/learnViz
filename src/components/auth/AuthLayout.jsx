import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { AuthIllustration } from '@/components/auth/AuthIllustration';

const containerVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.06,
      delayChildren: 0.05,
    },
  },
};

export const authItemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

export function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-brand-50">
      {/* Global navbar — consistent across every page */}
      <Navbar />

      <div className="flex flex-1">
        {/* Form column — white card pops on the pastel-purple background */}
        <div className="flex w-full lg:w-1/2 flex-col px-6 py-8 sm:px-10 lg:px-16">
          <main className="flex flex-1 items-center">
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="mx-auto w-full max-w-md rounded-3xl border border-border bg-surface p-6 shadow-lift sm:p-8"
            >
              {children}
            </motion.div>
          </main>
          <footer className="mt-8 text-xs text-ink-muted">
            © {new Date().getFullYear()} Code Nexus Ltd. · PTB Visual Learning
          </footer>
        </div>

        {/* Illustration column */}
        <div className="hidden lg:block lg:w-1/2 border-l border-border">
          <AuthIllustration />
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
