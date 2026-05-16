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
const MIN_STEP_MS = 2500;
const STEP_TRANSITION_MS = 300;

export function AnimationPlayer({ animationJson, onComplete, onStart, onReplay }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const containerRef = useRef(null);
  const cleanupRef = useRef(null);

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
    const rawDuration = step?.duration ?? DEFAULT_STEP_MS;
    const stepMs = Math.max(rawDuration, MIN_STEP_MS);
    const delay = stepMs / playbackSpeed;
    const advanceId = setTimeout(() => {
      if (currentStep >= totalSteps - 1) {
        setIsPlaying(false);
        onComplete?.();
        return;
      }
      setIsTransitioning(true);
      const stepId = setTimeout(() => {
        setCurrentStep((s) => s + 1);
        setIsTransitioning(false);
      }, STEP_TRANSITION_MS);
      // Store on ref via closure cleanup
      cleanupRef.current = () => clearTimeout(stepId);
    }, delay);
    return () => {
      clearTimeout(advanceId);
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
    };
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
  const progress = totalSteps <= 1 ? 0 : (currentStep / (totalSteps - 1)) * 100;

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
            key={`${animationJson?.type ?? 'none'}-${resetKey}-${currentStep}`}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
            style={{ pointerEvents: isTransitioning ? 'none' : 'auto' }}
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

      {/* Pastel controls bar */}
      <div
        style={{
          background: '#1E293B',
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          borderTop: '1px solid #334155',
        }}
      >
        <button
          type="button"
          onClick={togglePlay}
          style={{
            background: isPlaying ? '#475569' : '#A78BFA',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            padding: '7px 16px',
            fontSize: '12px',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            flexShrink: 0,
            transition: 'background .15s',
          }}
        >
          {isPlaying ? (
            <>
              <Pause size={13} /> Pause
            </>
          ) : (
            <>
              <Play size={13} /> {currentStep === 0 ? 'Play' : 'Resume'}
            </>
          )}
        </button>
        <button
          type="button"
          onClick={restart}
          aria-label="Restart"
          style={{
            background: '#334155',
            color: '#94A3B8',
            border: 'none',
            borderRadius: '8px',
            width: '32px',
            height: '32px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <RotateCcw size={14} />
        </button>
        {totalSteps > 1 && !animationJson?.hideTimeline && (
          <>
            <div
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const p = (e.clientX - r.left) / r.width;
                setCurrentStep(
                  Math.max(0, Math.min(totalSteps - 1, Math.round(p * (totalSteps - 1)))),
                );
                setIsPlaying(false);
              }}
              style={{
                flex: 1,
                height: '20px',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  height: '4px',
                  background: '#475569',
                  borderRadius: '999px',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    borderRadius: '999px',
                    background: 'linear-gradient(90deg,#A78BFA,#C4B5FD)',
                    width: `${progress}%`,
                    transition: 'width .2s ease',
                  }}
                />
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: `calc(${progress}% - 7px)`,
                  width: '14px',
                  height: '14px',
                  background: 'white',
                  border: '2px solid #A78BFA',
                  borderRadius: '50%',
                  transition: 'left .2s ease',
                  zIndex: 2,
                }}
              />
            </div>
            <span
              style={{
                fontSize: '11px',
                color: '#64748B',
                flexShrink: 0,
                minWidth: '48px',
                textAlign: 'center',
              }}
            >
              {currentStep + 1} / {totalSteps}
            </span>
          </>
        )}
        <div style={{ display: 'flex', gap: '3px', flexShrink: 0 }}>
          {[0.5, 1, 1.5, 2].map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setPlaybackSpeed(sp)}
              style={{
                background: playbackSpeed === sp ? '#A78BFA' : '#334155',
                color: playbackSpeed === sp ? 'white' : '#64748B',
                border: 'none',
                borderRadius: '6px',
                padding: '4px 7px',
                fontSize: '10px',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all .1s',
              }}
            >
              {sp}×
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label="Fullscreen"
          style={{
            background: '#334155',
            color: '#94A3B8',
            border: 'none',
            borderRadius: '8px',
            width: '32px',
            height: '32px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>
    </div>
  );
}

export default AnimationPlayer;
