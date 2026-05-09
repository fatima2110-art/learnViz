/**
 * GenericTemplate — fallback for any animation type without a dedicated renderer.
 *
 * Expected step shape:
 *   { label?: string, text?: string, image?: string, duration?: number }
 *
 * The parent AnimationPlayer wraps each step in an AnimatePresence fade, so
 * this template renders its content statically — no duplicate opacity animation.
 */
export function GenericTemplate({ data, currentStep }) {
  const step = data?.steps?.[currentStep];
  if (!step) return null;

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-8 py-6">
      <div className="w-full max-w-xl text-center">
        {step.label && (
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
            {step.label}
          </h2>
        )}
        {step.image && (
          <img
            src={step.image}
            alt={step.label ?? ''}
            className="mx-auto mt-6 max-h-48 w-auto rounded-xl object-contain shadow-soft"
          />
        )}
        {step.text && (
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            {step.text}
          </p>
        )}
      </div>
    </div>
  );
}

export default GenericTemplate;
