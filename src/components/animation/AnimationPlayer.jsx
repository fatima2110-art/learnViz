import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, Layers } from 'lucide-react';
import { TemplateSelector } from './TemplateSelector';
import { cn } from '@/lib/cn';

const SPEEDS = [
  { label: '0.5×', value: 0.5 },
  { label: '1×', value: 1 },
  { label: '1.5×', value: 1.5 },
  { label: '2×', value: 2 },
];

const DEFAULT_STEP_MS = 3000;

export function AnimationPlayer({ animationJson, onComplete, onStart, onReplay }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const containerRef = useRef(null);

  const steps = animationJson?.steps ?? [];
  const totalSteps = steps.length;

  const interactiveParams = animationJson?.interactive?.params ?? [];
  const [paramValues, setParamValues] = useState(() =>
    Object.fromEntries((interactiveParams ?? []).map((p) => [p.id, p.default ?? 0])),
  );

  useEffect(() => {
    setParamValues(
      Object.fromEntries((interactiveParams ?? []).map((p) => [p.id, p.default ?? 0])),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animationJson]);

  useEffect(() => {
    if (!isPlaying || totalSteps === 0) return;
    const step = steps[currentStep];
    const delay = (step?.duration ?? DEFAULT_STEP_MS) / playbackSpeed;
    const id = setTimeout(() => {
      if (currentStep >= totalSteps - 1) {
        setIsPlaying(false);
        onComplete?.();
      } else {
        setCurrentStep((s) => s + 1);
      }
    }, delay);
    return () => clearTimeout(id);
  }, [isPlaying, currentStep, playbackSpeed, steps, totalSteps, onComplete]);

  useEffect(() => {
    setCurrentStep(0);
    setIsPlaying(false);
  }, [animationJson]);

  useEffect(() => {
    function onFsChange() {
      setIsFullscreen(!!document.fullscreenElement);
    }
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  function togglePlay() {
    if (!isPlaying && currentStep >= totalSteps - 1) {
      setCurrentStep(0);
      setIsPlaying(true);
      onReplay?.();
      return;
    }
    if (!isPlaying) onStart?.();
    setIsPlaying((p) => !p);
  }

  function restart() {
    const wasCompleted = !isPlaying && currentStep >= totalSteps - 1;
    setCurrentStep(0);
    setIsPlaying(false);
    setResetKey((k) => k + 1);
    if (wasCompleted) onReplay?.();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }

  const playState = isPlaying ? 'playing' : currentStep === 0 ? 'idle' : 'paused';

  // ── Empty state ─────────────────────────────────────────────────────────────
  if (!animationJson || totalSteps === 0) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-white shadow-card">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Layers className="h-8 w-8" />
          </div>
          <p className="font-display text-lg font-semibold tracking-tight text-slate-800">
            Animation coming soon for this topic
          </p>
          <p className="max-w-xs text-sm text-slate-500">
            We're crafting an interactive animation for this concept. Check back soon.
          </p>
        </div>
      </div>
    );
  }

  // ── Player ───────────────────────────────────────────────────────────────────
  return (
    <div
      ref={containerRef}
      className="relative w-full select-none overflow-hidden rounded-2xl bg-white shadow-card"
    >
      {/* Viewport with subtle dot-grid on white */}
      <div
        className="relative aspect-video w-full overflow-hidden bg-white"
        style={{
          backgroundImage: 'radial-gradient(circle, #E5E7EB 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${animationJson?.type ?? 'none'}-${resetKey}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
          >
            <TemplateSelector
              data={animationJson}
              playState={playState}
              currentStep={currentStep}
              onStepChange={setCurrentStep}
              paramValues={paramValues}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Sliders strip — only when the animation declares interactive params */}
      {interactiveParams.length > 0 && (
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-2.5 space-y-1.5">
          {interactiveParams.map((p) => (
            <div key={p.id} className="flex items-center gap-3">
              <label
                htmlFor={`anim-slider-${p.id}`}
                className="w-32 shrink-0 text-xs font-medium text-slate-500"
              >
                {p.label}
              </label>
              <input
                id={`anim-slider-${p.id}`}
                type="range"
                min={p.min}
                max={p.max}
                step={p.step ?? 1}
                value={paramValues[p.id] ?? p.default ?? 0}
                onChange={(e) =>
                  setParamValues((v) => ({ ...v, [p.id]: Number(e.target.value) }))
                }
                className="flex-1 accent-rose-500"
              />
              <span className="w-14 shrink-0 text-right text-xs tabular-nums text-slate-700">
                {Number(paramValues[p.id] ?? p.default ?? 0).toFixed(
                  (p.step ?? 1) < 1 ? 1 : 0,
                )}
                {p.unit ? ` ${p.unit}` : ''}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Dark controls bar with embedded clickable step-progress bar */}
      <div className="flex items-center gap-3 bg-slate-800 px-4 py-3">
        {/* Play / Pause — with text */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-rose-500 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-800"
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4" /> Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" /> Play
            </>
          )}
        </button>

        {/* Restart */}
        <button
          type="button"
          onClick={restart}
          aria-label="Restart"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-slate-200 transition-colors hover:bg-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-800"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        {/* Clickable step dots with connecting rail */}
        <div
          className="relative h-6 flex-1 cursor-pointer"
          onClick={(e) => {
            if (totalSteps <= 1) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = (e.clientX - rect.left) / rect.width;
            const target = Math.max(
              0,
              Math.min(totalSteps - 1, Math.round(ratio * (totalSteps - 1))),
            );
            setIsPlaying(false);
            setCurrentStep(target);
          }}
        >
          {/* Rail */}
          <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-slate-700" />
          {/* Filled portion */}
          <motion.div
            className="absolute left-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-rose-400"
            animate={{
              width: totalSteps <= 1 ? '0%' : `${(currentStep / (totalSteps - 1)) * 100}%`,
            }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />
          {/* Dots */}
          {steps.map((_, i) => {
            const x = totalSteps === 1 ? 50 : (i / (totalSteps - 1)) * 100;
            const isPast = i < currentStep;
            const isCurrent = i === currentStep;
            return (
              <button
                key={i}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPlaying(false);
                  setCurrentStep(i);
                }}
                aria-label={`Jump to step ${i + 1}`}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                style={{ left: `${x}%` }}
              >
                <span
                  className={cn(
                    'block rounded-full transition-all',
                    isCurrent
                      ? 'h-3 w-3 bg-white scale-125 shadow-[0_0_0_2px_rgba(244,63,94,0.5)]'
                      : isPast
                        ? 'h-2.5 w-2.5 bg-rose-400'
                        : 'h-2.5 w-2.5 bg-slate-600 hover:bg-slate-400',
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Step counter */}
        <span className="shrink-0 text-xs tabular-nums text-slate-400">
          Step {currentStep + 1} of {totalSteps}
        </span>

        {/* Speed pills */}
        <div className="flex items-center gap-0.5 rounded-lg bg-slate-700/50 p-0.5">
          {SPEEDS.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setPlaybackSpeed(s.value)}
              aria-label={`Playback speed ${s.label}`}
              className={cn(
                'rounded-md px-2 py-1 text-xs font-semibold tabular-nums transition-colors',
                playbackSpeed === s.value
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-slate-600 hover:text-slate-200',
              )}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Fullscreen */}
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-700 text-slate-200 transition-colors hover:bg-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-800"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

export default AnimationPlayer;
