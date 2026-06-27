import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { AuthIllustration } from '@/components/auth/AuthIllustration';
import { BrandingPanel } from '@/components/auth/BrandingPanel';
import { useLanguage } from '@/i18n/LanguageProvider';
import { cn } from '@/lib/cn';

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

export function AuthLayout({ children, wide = false }) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-brand-50">
      <Navbar />

      <main className="flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-10 lg:px-12">
        <div className="w-full flex justify-center">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className={cn(
              "w-full rounded-3xl border border-border bg-surface p-6 shadow-lift sm:p-10",
              wide ? "max-w-6xl" : "max-w-md"
            )}
          >
            {children}
          </motion.div>
        </div>
        
        <footer className="mt-8 text-center text-xs text-ink-muted">
          © {new Date().getFullYear()} codenexusltd · PTB Visual Learning
        </footer>
      </main>
    </div>
  );
}

export default AuthLayout;
