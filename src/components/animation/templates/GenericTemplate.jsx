import { AnimatePresence, motion } from 'framer-motion';

/**
 * GenericTemplate — fallback for any animation type without a dedicated renderer.
 *
 * Expected step shape:
 *   { label?: string, text?: string, image?: string, duration?: number }
 *
 * Because AnimationPlayer no longer re-mounts the template on every step change
 * (only on Restart / animation-type change), this template owns its per-step
 * fade via AnimatePresence + key={currentStep}.
 */
export function GenericTemplate({ data, currentStep }) {
  const step = data?.steps?.[currentStep];

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-8 py-6">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-xl text-center"
        >
          {step?.label && (
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
              {step.label}
            </h2>
          )}
          {step?.image && (
            <img
              src={step.image}
              alt={step.label ?? ''}
              className="mx-auto mt-6 max-h-48 w-auto rounded-xl object-contain shadow-soft"
            />
          )}
          {step?.text && (
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              {step.text}
            </p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default GenericTemplate;
