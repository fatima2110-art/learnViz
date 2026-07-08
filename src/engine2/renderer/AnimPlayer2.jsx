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
  const [iframeKey, setIframeKey] = useState(0);
  const isHtml = spec && (spec.type === 'html_css_js' || spec.html !== undefined);

  // Guard against malformed/legacy specs: a non-HTML spec must have a steps
  // array AND the elements + canvas that computeFrame() needs, or it crashes
  // (which would take down the whole admin page). Anything short of that falls
  // through to a friendly "can't preview" state instead.
  const steps = Array.isArray(spec?.steps) ? spec.steps : [];
  const isTimeline =
    !isHtml && steps.length > 0 && Array.isArray(spec?.elements) && !!spec?.canvas;

  const stepCount = isHtml ? 1 : steps.length;
  const current = isHtml ? null : steps[step];
  const durationMs = current?.durationMs ?? 2500;

  // The tween runs for ~65% of the step's hold so motion settles before the
  // next step fires. Clamped so very short/long steps still feel right.
  const transitionSec = Math.min(Math.max((durationMs / 1000) * 0.65, 0.3), 1.4);

  const frame = useMemo(() => {
    if (isHtml || !isTimeline) return null;
    return computeFrame(spec, step);
  }, [spec, step, isHtml, isTimeline]);

  useEffect(() => {
    setStep(0);
    setPlaying(autoPlay);
  }, [spec, autoPlay]);

  useEffect(() => {
    if (isHtml || !playing) return undefined;
    if (step >= stepCount - 1) {
      setPlaying(false);
      onComplete?.();
      return undefined;
    }
    const id = setTimeout(() => setStep((s) => s + 1), durationMs);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, step, stepCount, durationMs, isHtml]);

  const narration = isHtml
    ? (spec?.narration?.[language] ?? spec?.narration?.en ?? '')
    : (current?.narration?.[language] ?? current?.narration?.en ?? '');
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
        {isHtml ? (
          <iframe
            key={iframeKey}
            srcDoc={`
              <!DOCTYPE html>
              <html>
                <head>
                  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
                  <style>
                    body {
                      background-color: #FBFAF7;
                      color: #1A1A1F;
                      font-family: system-ui, -apple-system, sans-serif;
                      margin: 0;
                      padding: 24px;
                      min-height: 400px;
                      display: flex;
                      flex-direction: column;
                      justify-content: center;
                      align-items: center;
                      overflow-x: hidden;
                    }
                    ${spec.css || ''}
                  </style>
                </head>
                <body>
                  ${spec.html || ''}
                  <script>
                    try {
                      ${spec.javascript || spec.js || ''}
                    } catch (e) {
                      console.error("Animation Error:", e);
                    }
                  </script>
                </body>
              </html>
            `}
            title="Animation Code Preview"
            style={{ width: '100%', height: '400px', border: 'none' }}
            sandbox="allow-scripts"
          />
        ) : isTimeline ? (
          <AnimStage
            spec={spec}
            frame={frame}
            transitionSec={transitionSec}
            language={language}
          />
        ) : (
          <div className="flex min-h-[200px] items-center justify-center px-6 py-12 text-center text-sm text-ink-muted">
            This animation can’t be previewed — its data is missing or in an unsupported format.
          </div>
        )}
      </div>

      {/* Narration */}
      <div className="border-t border-border px-5 py-4">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-muted mb-1.5">
          {isUrdu ? 'بیان' : 'Narration'}
          {isTimeline && (
            <span className="ml-2 font-normal normal-case tracking-normal opacity-70">
              {step + 1} / {stepCount}
            </span>
          )}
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
        {isHtml ? (
          <button
            type="button"
            onClick={() => setIframeKey(k => k + 1)}
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent/90"
          >
            <RotateCcw className="h-4 w-4" /> Restart Simulation
          </button>
        ) : isTimeline ? (
          <>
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
              {steps.map((_, i) => (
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
          </>
        ) : null}
      </div>
    </div>
  );
}

export default AnimPlayer2;
