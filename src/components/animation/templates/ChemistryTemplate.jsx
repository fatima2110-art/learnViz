import { motion } from 'framer-motion';

// ── Default atom layouts per type / step ──────────────────────────────────────
// Each entry is an array of steps; each step is an array of atom descriptors.
// Templates that supply step.atoms override these defaults.

const ATOM_PRESETS = {
  combustion_reaction: [
    // step 0 — Reactants: 2 Mg left, O₂ right
    [
      { id: 'mg1', sym: 'Mg', fill: '#E2E8F0', stroke: '#94A3B8', cx: 120, cy: 175, r: 36 },
      { id: 'mg2', sym: 'Mg', fill: '#E2E8F0', stroke: '#94A3B8', cx: 120, cy: 275, r: 36 },
      { id: 'o1',  sym: 'O',  fill: '#FECACA', stroke: '#F87171', cx: 450, cy: 195, r: 28 },
      { id: 'o2',  sym: 'O',  fill: '#FECACA', stroke: '#F87171', cx: 495, cy: 255, r: 28 },
    ],
    // step 1 — Reaction: atoms converge to centre
    [
      { id: 'mg1', sym: 'Mg', fill: '#E2E8F0', stroke: '#94A3B8', cx: 235, cy: 195, r: 36 },
      { id: 'mg2', sym: 'Mg', fill: '#E2E8F0', stroke: '#94A3B8', cx: 235, cy: 285, r: 36 },
      { id: 'o1',  sym: 'O',  fill: '#FECACA', stroke: '#F87171', cx: 362, cy: 195, r: 28 },
      { id: 'o2',  sym: 'O',  fill: '#FECACA', stroke: '#F87171', cx: 362, cy: 285, r: 28 },
    ],
    // step 2 — Products: two MgO pairs
    [
      { id: 'mg1', sym: 'Mg', fill: '#E2E8F0', stroke: '#94A3B8', cx: 162, cy: 225, r: 36 },
      { id: 'o1',  sym: 'O',  fill: '#FECACA', stroke: '#F87171', cx: 252, cy: 225, r: 28 },
      { id: 'mg2', sym: 'Mg', fill: '#E2E8F0', stroke: '#94A3B8', cx: 348, cy: 225, r: 36 },
      { id: 'o2',  sym: 'O',  fill: '#FECACA', stroke: '#F87171', cx: 438, cy: 225, r: 28 },
    ],
  ],
  // Generic layout for acid_base and displacement
  default: [
    [
      { id: 'a1', sym: 'A', fill: '#BFDBFE', stroke: '#60A5FA', cx: 160, cy: 225, r: 34 },
      { id: 'b1', sym: 'B', fill: '#FECACA', stroke: '#F87171', cx: 440, cy: 225, r: 34 },
    ],
    [
      { id: 'a1', sym: 'A', fill: '#BFDBFE', stroke: '#60A5FA', cx: 265, cy: 200, r: 34 },
      { id: 'b1', sym: 'B', fill: '#FECACA', stroke: '#F87171', cx: 340, cy: 250, r: 34 },
    ],
    [
      { id: 'a1', sym: 'AB', fill: '#C4B5FD', stroke: '#A78BFA', cx: 300, cy: 225, r: 42 },
      { id: 'b1', sym: 'B',  fill: '#FECACA', stroke: '#F87171', cx: 445, cy: 225, r: 24 },
    ],
  ],
};

// Spark directions for combustion_reaction at step 1
const SPARKS = [
  { dx: -68, dy: -72 }, { dx: 68, dy: -72 },
  { dx: -68, dy:  72 }, { dx: 68,  dy:  72 },
  { dx: -95, dy:   0 }, { dx: 95,  dy:   0 },
  { dx: -35, dy: -95 }, { dx: 35,  dy: -95 },
];

// Bond line path between two atoms (gap between their edges)
function BondPath({ a, b }) {
  const dx = b.cx - a.cx; const dy = b.cy - a.cy;
  const len = Math.sqrt(dx * dx + dy * dy);
  const ux = dx / len; const uy = dy / len;
  const x1 = a.cx + ux * a.r; const y1 = a.cy + uy * a.r;
  const x2 = b.cx - ux * b.r; const y2 = b.cy - uy * b.r;
  return (
    <motion.path
      d={`M ${x1} ${y1} L ${x2} ${y2}`}
      stroke="#94A3B8" strokeWidth={2} fill="none"
      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    />
  );
}

export function ChemistryTemplate({ data, currentStep }) {
  const type   = data?.type ?? 'combustion_reaction';
  const step   = data?.steps?.[currentStep];
  const preset = ATOM_PRESETS[type] ?? ATOM_PRESETS.default;

  // Use step.atoms if provided, else fall back to preset for this step index
  const atoms  = step?.atoms ?? preset[Math.min(currentStep, preset.length - 1)] ?? [];

  // Product bonds (step 2 of combustion_reaction)
  const showBonds = type === 'combustion_reaction' && currentStep === 2;

  // Sparks (step 1 of combustion_reaction)
  const showSparks = type === 'combustion_reaction' && currentStep === 1;

  // Bubble particles (acid_base)
  const showBubbles = type === 'acid_base' && currentStep >= 1;

  const sparkOrigin = { cx: 300, cy: 240 };

  return (
    <div className="absolute inset-0 flex flex-col">
      {/* Equation header */}
      {data?.equation && (
        <div className="flex items-center justify-center border-b border-border/40 bg-surface/80 px-4 py-2.5 backdrop-blur-sm">
          <span className="font-display text-base font-semibold tracking-tight text-ink">
            {data.equation}
          </span>
        </div>
      )}

      {/* SVG canvas */}
      <div className="relative flex-1 overflow-hidden">
        <svg
          viewBox="0 0 600 400"
          className="h-full w-full"
          style={{ fontFamily: 'Space Grotesk, sans-serif' }}
        >
          <defs>
            <filter id="chem-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity="0.12" />
            </filter>
            {/* Bubble gradient */}
            <radialGradient id="bubble-grad" cx="35%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#BFDBFE" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.4" />
            </radialGradient>
          </defs>

          {/* Bond lines (products) */}
          {showBonds && (() => {
            const mg1 = atoms.find((a) => a.id === 'mg1');
            const o1  = atoms.find((a) => a.id === 'o1');
            const mg2 = atoms.find((a) => a.id === 'mg2');
            const o2  = atoms.find((a) => a.id === 'o2');
            return (
              <>
                {mg1 && o1 && <BondPath a={mg1} b={o1} />}
                {mg2 && o2 && <BondPath a={mg2} b={o2} />}
              </>
            );
          })()}

          {/* Spark particles */}
          {showSparks && SPARKS.map((s, i) => (
            <motion.circle
              key={`spark-${i}`}
              r={4}
              fill="#FCD34D"
              initial={{ cx: sparkOrigin.cx, cy: sparkOrigin.cy, opacity: 1, r: 4 }}
              animate={{
                cx: sparkOrigin.cx + s.dx,
                cy: sparkOrigin.cy + s.dy,
                opacity: 0,
                r: 2,
              }}
              transition={{ duration: 0.7, delay: i * 0.04, ease: 'easeOut' }}
            />
          ))}

          {/* Bubble particles (acid_base) */}
          {showBubbles && [0, 1, 2, 3].map((i) => (
            <motion.circle
              key={`bubble-${currentStep}-${i}`}
              r={6 + i * 2}
              fill="url(#bubble-grad)"
              stroke="#93C5FD"
              strokeWidth={1}
              initial={{ cx: 280 + i * 30, cy: 320, opacity: 1 }}
              animate={{ cx: 270 + i * 32, cy: 80 + i * 15, opacity: 0 }}
              transition={{ duration: 1.2, delay: i * 0.15, ease: 'easeOut' }}
            />
          ))}

          {/* Atoms */}
          {atoms.map((atom) => (
            <motion.g key={atom.id} filter="url(#chem-shadow)">
              <motion.circle
                animate={{ cx: atom.cx, cy: atom.cy, r: atom.r }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                fill={atom.fill}
                stroke={atom.stroke}
                strokeWidth={2}
                opacity={atom.opacity ?? 1}
              />
              <motion.text
                animate={{ x: atom.cx, y: atom.cy + 1 }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={atom.sym.length > 2 ? 11 : 14}
                fontWeight="600"
                fill="#374151"
              >
                {atom.sym}
              </motion.text>
            </motion.g>
          ))}
        </svg>
      </div>

      {/* Step label */}
      {step?.label && (
        <div className="border-t border-border/40 bg-surface/80 px-6 py-3 text-center backdrop-blur-sm">
          <p className="font-display text-sm font-semibold tracking-tight text-ink">{step.label}</p>
          {step.text && (
            <p className="mt-0.5 text-xs text-ink-muted">{step.text}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default ChemistryTemplate;
