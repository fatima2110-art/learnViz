import { AnimatePresence, motion } from 'framer-motion';
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';

// ── Coordinate grid (graph_plot) ──────────────────────────────────────────────
function CoordinateGrid() {
  const W = 600; const H = 360; const CELL = 40;
  return (
    <g>
      {Array.from({ length: Math.ceil(W / CELL) + 1 }, (_, i) => (
        <line key={`v${i}`} x1={i * CELL} y1={0} x2={i * CELL} y2={H} stroke="#e5e7eb" strokeWidth="1" />
      ))}
      {Array.from({ length: Math.ceil(H / CELL) + 1 }, (_, i) => (
        <line key={`h${i}`} x1={0} y1={i * CELL} x2={W} y2={i * CELL} stroke="#e5e7eb" strokeWidth="1" />
      ))}
      <line x1={W / 2} y1={0} x2={W / 2} y2={H} stroke="#9ca3af" strokeWidth="2" />
      <line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke="#9ca3af" strokeWidth="2" />
    </g>
  );
}

// ── Pythagoras proof ──────────────────────────────────────────────────────────
// Triangle: A(210,290)  B(210,150)  C(350,290)  — right angle at A
// Leg a = AB = 140 px (vertical)
// Leg b = AC = 140 px (horizontal)
// Squares share vertices because it is an isosceles right triangle:
//   sq-a: A(210,290)→D(70,290)→E(70,150)→B(210,150)
//   sq-b: A(210,290)→C(350,290)→F(350,430)→G(210,430)
//   sq-c: B(210,150)→C(350,290)→H(210,430)→I(70,290)

const PY = {
  legA:  'M 210 290 L 210 150',
  legB:  'M 210 290 L 350 290',
  hyp:   'M 210 150 L 350 290',
  ra:    'M 210 270 L 230 270 L 230 290',
  sqA:   'M 210 290 L 70 290 L 70 150 L 210 150 Z',
  sqB:   'M 210 290 L 350 290 L 350 430 L 210 430 Z',
  sqC:   'M 210 150 L 350 290 L 210 430 L 70 290 Z',
};

// Transition presets: slow for newly introduced elements, fast for repeats
const slow  = (delay = 0) => ({ duration: 0.75, ease: 'easeOut', delay });
const fast  = ()           => ({ duration: 0.18, ease: 'easeOut' });

function PyProof({ currentStep: s }) {
  const showTri = s >= 0;
  const showSq  = s >= 1;
  const showEq  = s >= 2;

  return (
    <svg viewBox="0 0 500 470" className="h-full w-full" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
      {/* ── Squares (render below triangle) ────────────────────────────────── */}
      {showSq && (
        <>
          <motion.path d={PY.sqA} stroke="#3B5BDB" strokeWidth={2} fill="#3B5BDB" fillOpacity={0}
            initial={{ pathLength: 0, fillOpacity: 0 }}
            animate={{ pathLength: 1, fillOpacity: 0.09 }}
            transition={s === 1 ? slow(0)    : fast()} />
          <motion.path d={PY.sqB} stroke="#3B5BDB" strokeWidth={2} fill="#3B5BDB" fillOpacity={0}
            initial={{ pathLength: 0, fillOpacity: 0 }}
            animate={{ pathLength: 1, fillOpacity: 0.09 }}
            transition={s === 1 ? slow(0.12) : fast()} />
          <motion.path d={PY.sqC} stroke="#E8956E" strokeWidth={2} fill="#E8956E" fillOpacity={0}
            initial={{ pathLength: 0, fillOpacity: 0 }}
            animate={{ pathLength: 1, fillOpacity: 0.09 }}
            transition={s === 1 ? slow(0.26) : fast()} />
          <motion.text x={130} y={224} fontSize={15} fill="#3B5BDB" textAnchor="middle"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={s === 1 ? slow(0.5) : fast()}>a²</motion.text>
          <motion.text x={280} y={378} fontSize={15} fill="#3B5BDB" textAnchor="middle"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={s === 1 ? slow(0.6) : fast()}>b²</motion.text>
          <motion.text x={195} y={308} fontSize={15} fill="#E8956E" textAnchor="middle"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={s === 1 ? slow(0.7) : fast()}>c²</motion.text>
        </>
      )}

      {/* ── Triangle ───────────────────────────────────────────────────────── */}
      {showTri && (
        <>
          <motion.path d={PY.legA} stroke="#3B5BDB" strokeWidth={2.5} fill="none"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
            transition={s === 0 ? slow(0)    : fast()} />
          <motion.path d={PY.legB} stroke="#3B5BDB" strokeWidth={2.5} fill="none"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
            transition={s === 0 ? slow(0.15) : fast()} />
          <motion.path d={PY.hyp}  stroke="#E8956E" strokeWidth={2.5} fill="none"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
            transition={s === 0 ? slow(0.3)  : fast()} />
          <motion.path d={PY.ra}   stroke="#9ca3af" strokeWidth={1.5} fill="none"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
            transition={{ duration: 0.2 }} />
          <motion.text x={196} y={226} fontSize={17} fontWeight="bold" fill="#3B5BDB" textAnchor="end"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={s === 0 ? slow(0.45) : fast()}>a</motion.text>
          <motion.text x={280} y={312} fontSize={17} fontWeight="bold" fill="#3B5BDB" textAnchor="middle"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={s === 0 ? slow(0.55) : fast()}>b</motion.text>
          <motion.text x={296} y={212} fontSize={17} fontWeight="bold" fill="#E8956E" textAnchor="start"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={s === 0 ? slow(0.65) : fast()}>c</motion.text>
        </>
      )}

      {/* ── Equation ───────────────────────────────────────────────────────── */}
      {showEq && (
        <motion.text x={250} y={52} fontSize={22} fontWeight="700" fill="#1A1A1F" textAnchor="middle"
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
          c² = a² + b²  ∴  Proved ✓
        </motion.text>
      )}
    </svg>
  );
}

// ── Main template ─────────────────────────────────────────────────────────────
export function MathTemplate({ data, currentStep }) {
  const type = data?.type ?? 'geometric_proof';
  const step = data?.steps?.[currentStep];

  return (
    <div className="absolute inset-0 flex flex-col">
      {/* SVG canvas area */}
      <div className="relative flex-1 overflow-hidden">
        {type === 'graph_plot' && (
          <svg viewBox="0 0 600 360" className="absolute inset-0 h-full w-full">
            <CoordinateGrid />
          </svg>
        )}

        <div className="absolute inset-0 flex items-center justify-center p-4">
          {type === 'geometric_proof' && (
            <PyProof currentStep={currentStep} />
          )}

          {type === 'algebra_step' && (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="text-center"
              >
                {step?.latex ? (
                  <div className="text-3xl [&_.katex]:font-normal [&_.katex-html]:leading-snug">
                    <BlockMath math={step.latex} />
                  </div>
                ) : (
                  <p className="font-display text-2xl font-semibold tracking-tight text-ink">
                    {step?.text}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          )}

          {type === 'graph_plot' && step?.latex && (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="relative z-10 rounded-xl bg-surface/90 px-4 py-2 shadow-soft"
              >
                <InlineMath math={step.latex} />
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* Info strip */}
      {step && (
        <div className="border-t border-border/50 bg-surface/90 px-6 py-3 backdrop-blur-sm">
          {step.label && (
            <p className="font-display text-sm font-semibold tracking-tight text-ink">
              {step.label}
            </p>
          )}
          {step.text && type !== 'algebra_step' && (
            <p className="mt-0.5 text-xs text-ink-muted">{step.text}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default MathTemplate;
