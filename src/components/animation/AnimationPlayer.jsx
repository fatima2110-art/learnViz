import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, Layers } from 'lucide-react';
import { TemplateSelector } from './TemplateSelector';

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
  // Incremented on Restart so templates fully remount and re-animate from step 0.
  // NOT keyed on currentStep — templates handle their own per-step transitions.
  const [resetKey, setResetKey] = useState(0);
  const containerRef = useRef(null);

  const steps = animationJson?.steps ?? [];
  const totalSteps = steps.length;

  // Auto-advance: schedules next step after current step's duration / speed.
  // Cancelled automatically when currentStep, isPlaying, or speed changes.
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

  // Reset to step 0 whenever a new animation is loaded.
  useEffect(() => {
    setCurrentStep(0);
    setIsPlaying(false);
  }, [animationJson]);

  // Mirror the browser fullscreen state into local state.
  useEffect(() => {
    function onFsChange() {
      setIsFullscreen(!!document.fullscreenElement);
    }
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  function togglePlay() {
    if (!isPlaying && currentStep >= totalSteps - 1) {
      // Replay after completion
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

  const progress =
    totalSteps <= 1 ? (totalSteps === 1 ? 100 : 0) : (currentStep / (totalSteps - 1)) * 100;
  const playState = isPlaying ? 'playing' : currentStep === 0 ? 'idle' : 'paused';

  // ── Empty state ─────────────────────────────────────────────────────────────
  if (!animationJson || totalSteps === 0) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-ink/5 text-ink-muted">
            <Layers className="h-8 w-8" />
          </div>
          <p className="font-display text-lg font-semibold tracking-tight text-ink">
            Animation coming soon for this topic
          </p>
          <p className="max-w-xs text-sm text-ink-muted">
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
      className="relative w-full select-none overflow-hidden rounded-2xl border border-border bg-canvas"
    >
      {/* Viewport with dot-grid background */}
      <div
        className="relative aspect-video w-full overflow-hidden"
        style={{
          backgroundColor: '#FAFAF8',
          backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)',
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
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Controls bar */}
      <div className="flex items-center gap-2 border-t border-border bg-surface px-4 py-3">
        {/* Play / Pause */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-white transition-colors hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>

        {/* Restart */}
        <button
          type="button"
          onClick={restart}
          aria-label="Restart"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        {/* Speed selector */}
        <select
          value={playbackSpeed}
          onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
          aria-label="Playback speed"
          className="h-9 rounded-lg border border-border bg-surface px-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
        >
          {SPEEDS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        {/* Step indicator */}
        <span className="flex-1 text-center text-sm text-ink-muted">
          Step {currentStep + 1} of {totalSteps}
        </span>

        {/* Fullscreen */}
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-canvas hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Step progress bar */}
      <div className="h-1 w-full bg-ink/10">
        <motion.div
          className="h-full bg-accent"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

export default AnimationPlayer;
