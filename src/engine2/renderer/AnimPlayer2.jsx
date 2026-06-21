// ============================================================================
// engine2 / renderer / AnimPlayer2.jsx
// ----------------------------------------------------------------------------
// The shared player for the engine2 animation engine. The SAME component is
// used for admin preview and the student view.
//
// - Drives a step timeline (auto-advance while playing).
// - Renders the current frame via <AnimStage>.
// - Shows bilingual narration using the existing useLanguage() context.
// - Controls: Play/Pause, Replay, click-to-jump step dots.
//
// Props:
//   spec        validated AnimSpec (run validateAnimSpec first)
//   autoPlay    start playing on mount (default true)
//   onComplete  called once when the last step finishes
// ============================================================================

import { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageProvider';
import { computeFrame } from './ops';
import { AnimStage } from './AnimStage';

export function AnimPlayer2({ spec, autoPlay = true, onComplete }) {
  const { language } = useLanguage();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);

  const stepCount = spec.steps.length;
  const current = spec.steps[step];
  const durationMs = current?.durationMs ?? 2500;

  // The tween runs for ~65% of the step's hold so motion settles before the
  // next step fires. Clamped so very short/long steps still feel right.
  const transitionSec = Math.min(Math.max((durationMs / 1000) * 0.65, 0.3), 1.4);

  const frame = useMemo(() => computeFrame(spec, step), [spec, step]);

  useEffect(() => {
    if (!playing) return undefined;
    if (step >= stepCount - 1) {
      setPlaying(false);
      onComplete?.();
      return undefined;
    }
    const id = setTimeout(() => setStep((s) => s + 1), durationMs);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, step, stepCount, durationMs]);

  const narration =
    current?.narration?.[language] ?? current?.narration?.en ?? '';
  const isUrdu = language === 'ur';
  const atEnd = step >= stepCount - 1;

  function togglePlay() {
    if (atEnd && !playing) {
      setStep(0);
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  }

  function replay() {
    setStep(0);
    setPlaying(true);
  }

  return (
    <div className="rounded-3xl border border-border bg-surface shadow-soft overflow-hidden">
      {/* Stage */}
      <div className="bg-canvas">
        <AnimStage
          spec={spec}
          frame={frame}
          transitionSec={transitionSec}
          language={language}
        />
      </div>

      {/* Narration */}
      <div className="border-t border-border px-5 py-4">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
          {isUrdu ? 'بیان' : 'Narration'}
          <span className="ml-2 font-normal normal-case tracking-normal opacity-70">
            {step + 1} / {stepCount}
          </span>
        </p>
        <p
          dir={isUrdu ? 'rtl' : 'ltr'}
          className={
            isUrdu
              ? 'font-urdu text-lg leading-relaxed text-ink'
              : 'font-sans text-[15px] leading-relaxed text-ink'
          }
        >
          {narration}
        </p>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 border-t border-border px-5 py-3">
        <button
          type="button"
          onClick={togglePlay}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent/90"
        >
          {playing ? (
            <>
              <Pause className="h-4 w-4" /> Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" /> {atEnd ? 'Replay' : 'Play'}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={replay}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink hover:bg-canvas"
        >
          <RotateCcw className="h-4 w-4" /> Restart
        </button>

        {/* Step dots */}
        <div className="ml-auto flex items-center gap-1.5">
          {spec.steps.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to step ${i + 1}`}
              onClick={() => {
                setStep(i);
                setPlaying(false);
              }}
              className={
                'h-2 rounded-full transition-all ' +
                (i === step
                  ? 'w-6 bg-accent'
                  : 'w-2 bg-border hover:bg-ink-muted/40')
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default AnimPlayer2;
