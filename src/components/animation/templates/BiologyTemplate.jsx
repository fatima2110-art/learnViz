import { motion } from 'framer-motion';

// ── Default cell components revealed step by step ─────────────────────────────
// Each entry is an array of component descriptors visible FROM that step onwards.
// Components that appeared in earlier steps are kept visible (no unmount).

const CELL_COMPONENTS = [
  // step 0 — membrane + nucleus
  {
    id: 'membrane',
    type: 'ellipse',
    cx: 300, cy: 210, rx: 220, ry: 165,
    fill: '#ECFDF5', stroke: '#34D399', strokeWidth: 3,
    label: 'Cell Membrane', labelX: 300, labelY: 42,
    lineX1: 300, lineY1: 48, lineX2: 300, lineY2: 55,
  },
  {
    id: 'nucleus',
    type: 'ellipse',
    cx: 300, cy: 210, rx: 60, ry: 52,
    fill: '#FEF9C3', stroke: '#FBBF24', strokeWidth: 2.5,
    label: 'Nucleus', labelX: 430, labelY: 175,
    lineX1: 358, lineY1: 210, lineX2: 424, lineY2: 175,
  },
];

const STEP_COMPONENTS = [
  // step 1 — mitochondria
  [
    {
      id: 'mito1',
      type: 'ellipse',
      cx: 180, cy: 165, rx: 36, ry: 20,
      fill: '#FEE2E2', stroke: '#F87171', strokeWidth: 2,
      label: 'Mitochondria', labelX: 90, labelY: 120,
      lineX1: 158, lineY1: 155, lineX2: 136, lineY2: 126,
    },
    {
      id: 'mito2',
      type: 'ellipse',
      cx: 400, cy: 268, rx: 32, ry: 18,
      fill: '#FEE2E2', stroke: '#F87171', strokeWidth: 2,
      label: null,
    },
  ],
  // step 2 — ribosomes + vacuole
  [
    {
      id: 'vacuole',
      type: 'ellipse',
      cx: 265, cy: 222, rx: 28, ry: 24,
      fill: '#DBEAFE', stroke: '#60A5FA', strokeWidth: 2,
      label: 'Vacuole', labelX: 130, labelY: 270,
      lineX1: 238, lineY1: 234, lineX2: 176, lineY2: 266,
    },
    {
      id: 'rib1',
      type: 'circle',
      cx: 352, cy: 182, r: 7,
      fill: '#C4B5FD', stroke: '#A78BFA', strokeWidth: 1.5,
      label: 'Ribosome', labelX: 440, labelY: 148,
      lineX1: 358, lineY1: 178, lineX2: 434, lineY2: 151,
    },
    {
      id: 'rib2',
      type: 'circle',
      cx: 340, cy: 255, r: 7,
      fill: '#C4B5FD', stroke: '#A78BFA', strokeWidth: 1.5,
      label: null,
    },
    {
      id: 'rib3',
      type: 'circle',
      cx: 268, cy: 162, r: 7,
      fill: '#C4B5FD', stroke: '#A78BFA', strokeWidth: 1.5,
      label: null,
    },
  ],
];

const STAGGER_ITEM = {
  hidden: { opacity: 0, scale: 0.8 },
  show:   { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

function CellComponent({ comp, animate = true }) {
  const motionProps = animate
    ? { variants: STAGGER_ITEM }
    : {};

  return (
    <motion.g {...motionProps}>
      {comp.type === 'ellipse' && (
        <ellipse
          cx={comp.cx} cy={comp.cy}
          rx={comp.rx} ry={comp.ry}
          fill={comp.fill}
          stroke={comp.stroke}
          strokeWidth={comp.strokeWidth}
        />
      )}
      {comp.type === 'circle' && (
        <circle
          cx={comp.cx} cy={comp.cy}
          r={comp.r}
          fill={comp.fill}
          stroke={comp.stroke}
          strokeWidth={comp.strokeWidth}
        />
      )}
      {/* Leader line */}
      {comp.label && (
        <motion.line
          x1={comp.lineX1} y1={comp.lineY1}
          x2={comp.lineX2} y2={comp.lineY2}
          stroke={comp.stroke}
          strokeWidth={1.2}
          strokeDasharray="4 3"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        />
      )}
      {/* Label text */}
      {comp.label && (
        <motion.text
          x={comp.labelX} y={comp.labelY}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={12}
          fontWeight="600"
          fill="#374151"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.45 }}
        >
          {comp.label}
        </motion.text>
      )}
    </motion.g>
  );
}

export function BiologyTemplate({ data, currentStep }) {
  const step = data?.steps?.[currentStep];

  // Collect which extra step-component groups to show (up to currentStep)
  const visibleStepComps = STEP_COMPONENTS.slice(0, currentStep);

  const containerVariants = {
    hidden: { opacity: 1 },
    show:   { opacity: 1, transition: { staggerChildren: 0.12 } },
  };

  return (
    <div className="absolute inset-0 flex flex-col">
      <div className="relative flex-1 overflow-hidden">
        <svg
          viewBox="0 0 600 390"
          className="h-full w-full"
          style={{ fontFamily: 'Space Grotesk, sans-serif' }}
        >
          {/* Base layer — membrane + nucleus (always visible) */}
          {CELL_COMPONENTS.map((comp, i) => (
            <CellComponent key={comp.id} comp={comp} animate={false} />
          ))}

          {/* Step-gated layers — stagger in as steps progress */}
          {visibleStepComps.map((group, gi) => (
            <motion.g
              key={`group-${gi}`}
              variants={containerVariants}
              initial="hidden"
              animate="show"
            >
              {group.map((comp) => (
                <CellComponent key={comp.id} comp={comp} animate={true} />
              ))}
            </motion.g>
          ))}

          {/* Parallax depth: subtle inner shadow ring for depth */}
          <ellipse
            cx={300} cy={210} rx={218} ry={163}
            fill="none"
            stroke="#34D399"
            strokeWidth={1}
            strokeOpacity={0.3}
          />
        </svg>
      </div>

      {/* Step info */}
      {step && (
        <div className="border-t border-border/40 bg-surface/80 px-6 py-3 backdrop-blur-sm">
          {step.label && (
            <p className="font-display text-sm font-semibold tracking-tight text-ink">{step.label}</p>
          )}
          {step.text && (
            <p className="mt-0.5 text-xs text-ink-muted">{step.text}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default BiologyTemplate;
