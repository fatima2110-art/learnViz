import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';
import { cn } from '@/lib/cn';

const variantStyles = {
  default: 'bg-surface text-ink ring-border',
  success: 'bg-surface text-ink ring-premium/30',
  error: 'bg-surface text-ink ring-accent-warm/40',
};

const variantIcon = {
  default: Info,
  success: CheckCircle2,
  error: AlertCircle,
};

const variantIconColor = {
  default: 'text-ink-muted',
  success: 'text-premium',
  error: 'text-accent-warm',
};

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const removeToast = useToastStore((s) => s.removeToast);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed top-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const Icon = variantIcon[t.variant] ?? Info;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 24, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-2xl px-4 py-3 shadow-lift ring-1 ring-inset',
                variantStyles[t.variant] ?? variantStyles.default,
              )}
            >
              <Icon
                className={cn('mt-0.5 h-5 w-5 shrink-0', variantIconColor[t.variant] ?? variantIconColor.default)}
                aria-hidden="true"
              />
              <p className="flex-1 text-sm leading-relaxed">{t.message}</p>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                className="rounded-md p-1 text-ink-muted hover:bg-ink/5 hover:text-ink transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export default Toaster;
