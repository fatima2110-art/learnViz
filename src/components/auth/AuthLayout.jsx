import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { AuthIllustration } from '@/components/auth/AuthIllustration';
import { BrandingPanel } from '@/components/auth/BrandingPanel';
import { useLanguage } from '@/i18n/LanguageProvider';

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

  // Wide mode — used by the multi-field signup flow. Mirrors the Login page as a
  // matched pair: Login is panel-left / form-right, Signup is form-left /
  // panel-right. The panel is the SAME BrandingPanel as Login, but narrower
  // (compact) so the wide, 3-column form gets the horizontal room it needs.
  if (wide) {
    return (
      <div className="min-h-screen flex flex-col bg-brand-50">
        <Navbar />

        <div className="flex flex-1">
          {/* Form column — left, takes the remaining (larger) share */}
          <main className="flex w-full flex-1 flex-col px-6 py-8 sm:px-10 lg:px-12">
            <div className="flex flex-1 items-center justify-center">
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="mx-auto w-full max-w-3xl rounded-3xl border border-border bg-surface p-6 shadow-lift sm:p-8"
              >
                {children}
              </motion.div>
            </div>
            <footer className="mt-8 text-center text-xs text-ink-muted">
              © {new Date().getFullYear()} Code Nexus Ltd. · PTB Visual Learning
            </footer>
          </main>

          {/* Branding column — right, narrower; hidden below lg (mirrors Login) */}
          <aside className="hidden lg:block lg:w-[34%] xl:w-[32%] border-l border-border">
            <BrandingPanel t={t} compact />
          </aside>
        </div>
      </div>
    );
  }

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
