import { motion } from 'framer-motion';

// =============================================================================
// ChemistryTemplate
// -----------------------------------------------------------------------------
// Single SVG canvas (viewBox 0 0 600 400) dispatched to a per-type renderer.
// Each renderer is its own function so behaviour stays separated and scientifically
// specific. Existing 3 types (combustion_reaction, acid_base, displacement) keep
// their original visual contract — JSONs authored against them must still play
// identically. New types use the same colour palette, easing curve, and atom
// component as the existing ones.
// =============================================================================

// ── Constants ────────────────────────────────────────────────────────────────
const EASE = [0.22, 1, 0.36, 1];
const ATOM_DUR = 0.75;

const ATOM_COLORS = {
  H:  { fill: '#F8FAFC', stroke: '#CBD5E1' },
  O:  { fill: '#FECACA', stroke: '#F87171' },
  C:  { fill: '#1E293B', stroke: '#475569', textColor: '#FFFFFF' },
  N:  { fill: '#BFDBFE', stroke: '#3B82F6' },
  Na: { fill: '#DDD6FE', stroke: '#A78BFA' },
  Cl: { fill: '#BBF7D0', stroke: '#4ADE80' },
  Mg: { fill: '#E2E8F0', stroke: '#94A3B8' },
  Ca: { fill: '#FED7AA', stroke: '#FB923C' },
  K:  { fill: '#FBCFE8', stroke: '#EC4899' },
  Fe: { fill: '#FDE68A', stroke: '#F59E0B' },
  Cu: { fill: '#FCA5A5', stroke: '#DC2626' },
  S:  { fill: '#FEF08A', stroke: '#EAB308' },
  P:  { fill: '#FCD34D', stroke: '#D97706' },
  DEFAULT: { fill: '#E2E8F0', stroke: '#94A3B8' },
};

function colorFor(sym) {
  // Strip charge marks so 'Na+' still picks up the Na palette.
  const base = (sym ?? '').replace(/[⁺⁻+\-\d₀₁₂₃₄₅₆₇₈₉]/g, '');
  return ATOM_COLORS[base] ?? ATOM_COLORS.DEFAULT;
}

// Periodic-table category palette (IUPAC-conventional school colors).
const PT_CATEGORIES = {
  alkali:       '#FCA5A5',
  alkaline:     '#FED7AA',
  transition:   '#FEF08A',
  posttrans:    '#D4D4D8',
  metalloid:    '#BEF264',
  nonmetal:     '#BBF7D0',
  halogen:      '#A7F3D0',
  noble:        '#DDD6FE',
  lanthanide:   '#FBCFE8',
  actinide:     '#F9A8D4',
};

// ── Common helpers (atoms, bonds, arrows) ────────────────────────────────────

function Atom({ atom, dur = ATOM_DUR, delay = 0 }) {
  const c = colorFor(atom.sym);
  const fill = atom.fill ?? c.fill;
  const stroke = atom.stroke ?? c.stroke;
  const textColor = atom.textColor ?? c.textColor ?? '#374151';
  const r = atom.r ?? 28;
  return (
    <motion.g filter="url(#chem-shadow)" opacity={atom.opacity ?? 1}>
      <motion.circle
        animate={{ cx: atom.cx, cy: atom.cy, r }}
        transition={{ duration: dur, delay, ease: EASE }}
        fill={fill}
        stroke={stroke}
        strokeWidth={2}
      />
      <motion.text
        animate={{ x: atom.cx, y: atom.cy + 1 }}
        transition={{ duration: dur, delay, ease: EASE }}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={atom.sym && atom.sym.length > 2 ? 11 : 14}
        fontWeight="600"
        fill={textColor}
      >
        {atom.sym ?? ''}
      </motion.text>
    </motion.g>
  );
}

function BondLine({ a, b, count = 1, color = '#94A3B8' }) {
  // Draw `count` parallel bond lines between two atoms' edges.
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const x1 = a.cx + ux * (a.r ?? 28);
  const y1 = a.cy + uy * (a.r ?? 28);
  const x2 = b.cx - ux * (b.r ?? 28);
  const y2 = b.cy - uy * (b.r ?? 28);
  const gap = 4;
  const offsets = count === 1 ? [0] : count === 2 ? [-gap, gap] : [-gap * 1.6, 0, gap * 1.6];
  return (
    <>
      {offsets.map((o, i) => (
        <motion.path
          key={i}
          d={`M ${x1 + nx * o} ${y1 + ny * o} L ${x2 + nx * o} ${y2 + ny * o}`}
          stroke={color}
          strokeWidth={2}
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        />
      ))}
    </>
  );
}

function Arrow({ x1, y1, x2, y2, color = '#475569', width = 2, dash, headSize = 7 }) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const hx = x2 - ux * headSize;
  const hy = y2 - uy * headSize;
  const nx = -uy * (headSize * 0.55);
  const ny = ux * (headSize * 0.55);
  return (
    <g>
      <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={color} strokeWidth={width} strokeDasharray={dash} />
      <polygon
        points={`${x2},${y2} ${hx + nx},${hy + ny} ${hx - nx},${hy - ny}`}
        fill={color}
      />
    </g>
  );
}

function getParam(paramValues, id, fallback) {
  const v = paramValues?.[id];
  return v === undefined || v === null || Number.isNaN(v) ? fallback : Number(v);
}

// =============================================================================
// EXISTING RENDERERS — preserve current visual contract
// =============================================================================

const COMBUSTION_PRESETS = [
  // step 0 — Reactants: 2 Mg left, O₂ right
  [
    { id: 'mg1', sym: 'Mg', cx: 120, cy: 175, r: 36 },
    { id: 'mg2', sym: 'Mg', cx: 120, cy: 275, r: 36 },
    { id: 'o1',  sym: 'O',  cx: 450, cy: 195, r: 28 },
    { id: 'o2',  sym: 'O',  cx: 495, cy: 255, r: 28 },
  ],
  // step 1 — Atoms converge
  [
    { id: 'mg1', sym: 'Mg', cx: 235, cy: 195, r: 36 },
    { id: 'mg2', sym: 'Mg', cx: 235, cy: 285, r: 36 },
    { id: 'o1',  sym: 'O',  cx: 362, cy: 195, r: 28 },
    { id: 'o2',  sym: 'O',  cx: 362, cy: 285, r: 28 },
  ],
  // step 2 — MgO pairs
  [
    { id: 'mg1', sym: 'Mg', cx: 162, cy: 225, r: 36 },
    { id: 'o1',  sym: 'O',  cx: 252, cy: 225, r: 28 },
    { id: 'mg2', sym: 'Mg', cx: 348, cy: 225, r: 36 },
    { id: 'o2',  sym: 'O',  cx: 438, cy: 225, r: 28 },
  ],
];

const SPARK_DIRS = [
  { dx: -68, dy: -72 }, { dx: 68, dy: -72 },
  { dx: -68, dy:  72 }, { dx: 68, dy:  72 },
  { dx: -95, dy:  0 }, { dx: 95, dy:  0 },
  { dx: -35, dy: -95 }, { dx: 35, dy: -95 },
];

function renderCombustionReaction(step, data, _params, currentStep) {
  const atoms = step?.atoms ?? COMBUSTION_PRESETS[Math.min(currentStep, 2)] ?? [];
  const showBonds = currentStep === 2;
  const showSparks = currentStep === 1;
  return (
    <>
      {showBonds && (() => {
        const a = atoms.find((x) => x.id === 'mg1');
        const b = atoms.find((x) => x.id === 'o1');
        const c = atoms.find((x) => x.id === 'mg2');
        const d = atoms.find((x) => x.id === 'o2');
        return (
          <>
            {a && b && <BondLine a={a} b={b} />}
            {c && d && <BondLine a={c} b={d} />}
          </>
        );
      })()}
      {showSparks && SPARK_DIRS.map((s, i) => (
        <motion.circle
          key={`spark-${i}`}
          r={4}
          fill="#FCD34D"
          initial={{ cx: 300, cy: 240, opacity: 1, r: 4 }}
          animate={{ cx: 300 + s.dx, cy: 240 + s.dy, opacity: 0, r: 2 }}
          transition={{ duration: 0.7, delay: i * 0.04, ease: 'easeOut' }}
        />
      ))}
      {atoms.map((a) => <Atom key={a.id} atom={a} />)}
    </>
  );
}

const DEFAULT_AB_PRESET = [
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
];

function renderAcidBase(step, _data, _params, currentStep) {
  const atoms = step?.atoms ?? DEFAULT_AB_PRESET[Math.min(currentStep, 2)] ?? [];
  const showBubbles = currentStep >= 1;
  return (
    <>
      {showBubbles && [0, 1, 2, 3].map((i) => (
        <motion.circle
          key={`bubble-${currentStep}-${i}`}
          r={6 + i * 2}
          fill="url(#chem-bubble-grad)"
          stroke="#93C5FD"
          strokeWidth={1}
          initial={{ cx: 280 + i * 30, cy: 320, opacity: 1 }}
          animate={{ cx: 270 + i * 32, cy: 80 + i * 15, opacity: 0 }}
          transition={{ duration: 1.2, delay: i * 0.15, ease: 'easeOut' }}
        />
      ))}
      {atoms.map((a) => <Atom key={a.id} atom={a} />)}
    </>
  );
}

function renderDisplacement(step, _data, _params, currentStep) {
  const atoms = step?.atoms ?? DEFAULT_AB_PRESET[Math.min(currentStep, 2)] ?? [];
  return atoms.map((a) => <Atom key={a.id} atom={a} />);
}

// =============================================================================
// REACTIONS — synthesis / decomposition / precipitation
// =============================================================================

function renderSynthesis(step, _data, _params, currentStep) {
  // A + B → AB. Two atoms slide together to form one compound circle.
  const presets = [
    [
      { id: 'a', sym: 'A', cx: 170, cy: 225, r: 34, fill: '#BFDBFE', stroke: '#3B82F6' },
      { id: 'b', sym: 'B', cx: 430, cy: 225, r: 34, fill: '#FECACA', stroke: '#F87171' },
    ],
    [
      { id: 'a', sym: 'A', cx: 270, cy: 225, r: 34, fill: '#BFDBFE', stroke: '#3B82F6' },
      { id: 'b', sym: 'B', cx: 330, cy: 225, r: 34, fill: '#FECACA', stroke: '#F87171' },
    ],
    [
      { id: 'a', sym: 'AB', cx: 300, cy: 225, r: 46, fill: '#C4B5FD', stroke: '#A78BFA' },
    ],
  ];
  const atoms = step?.atoms ?? presets[Math.min(currentStep, 2)];
  return atoms.map((a) => <Atom key={a.id} atom={a} />);
}

function renderDecomposition(step, _data, _params, currentStep) {
  // AB → A + B. Compound splits into two atoms moving apart.
  const presets = [
    [{ id: 'ab', sym: 'AB', cx: 300, cy: 225, r: 46, fill: '#C4B5FD', stroke: '#A78BFA' }],
    [
      { id: 'a', sym: 'A', cx: 260, cy: 225, r: 34, fill: '#BFDBFE', stroke: '#3B82F6' },
      { id: 'b', sym: 'B', cx: 340, cy: 225, r: 34, fill: '#FECACA', stroke: '#F87171' },
    ],
    [
      { id: 'a', sym: 'A', cx: 160, cy: 225, r: 34, fill: '#BFDBFE', stroke: '#3B82F6' },
      { id: 'b', sym: 'B', cx: 440, cy: 225, r: 34, fill: '#FECACA', stroke: '#F87171' },
    ],
  ];
  const atoms = step?.atoms ?? presets[Math.min(currentStep, 2)];
  return atoms.map((a) => <Atom key={a.id} atom={a} />);
}

function renderPrecipitation(_step, _data, _params, currentStep) {
  // Two clear beakers pour into one; solid forms and settles.
  return (
    <>
      {/* Left beaker */}
      <rect x="80" y="80" width="120" height="160" rx="8" fill="#DBEAFE" stroke="#3B82F6" strokeWidth={2} opacity={currentStep === 0 ? 1 : 0.4} />
      {/* Right beaker */}
      <rect x="400" y="80" width="120" height="160" rx="8" fill="#FEE2E2" stroke="#F87171" strokeWidth={2} opacity={currentStep === 0 ? 1 : 0.4} />
      {/* Mixed beaker */}
      <rect x="220" y="100" width="160" height="220" rx="10" fill="#F3E8FF" stroke="#A78BFA" strokeWidth={2} />
      {/* Solid precipitate forming */}
      {currentStep >= 1 && [...Array(14)].map((_, i) => {
        const settled = currentStep >= 2;
        const cx = 240 + (i % 7) * 20;
        const cyTarget = settled ? 295 - Math.floor(i / 7) * 8 : 180 + (i % 3) * 12;
        return (
          <motion.circle
            key={`pp-${i}`}
            r={5}
            fill="#7C3AED"
            initial={{ cx, cy: 150, opacity: 0 }}
            animate={{ cx, cy: cyTarget, opacity: 1 }}
            transition={{ duration: 0.9, delay: i * 0.04, ease: EASE }}
          />
        );
      })}
      <text x="140" y="260" textAnchor="middle" fontSize="12" fill="#1E293B">Solution A</text>
      <text x="460" y="260" textAnchor="middle" fontSize="12" fill="#1E293B">Solution B</text>
      <text x="300" y="350" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E293B">{currentStep >= 2 ? 'Precipitate settles' : 'Mix → precipitate forms'}</text>
    </>
  );
}

// =============================================================================
// STATES & PHASE CHANGES
// =============================================================================

function renderStatesParticles(_step, _data, paramValues, currentStep) {
  // 3 panels (solid, liquid, gas). Temperature slider drives a highlight that
  // moves across the three panels: <0°C → solid, 0–99°C → liquid, ≥100°C → gas.
  // Step also picks a panel; both highlights apply so author can drive either.
  const T = getParam(paramValues, 'temperature', 25);
  const stateIdx = currentStep; // step ∈ {0,1,2} maps to solid/liquid/gas
  const tEmphIdx = T < 0 ? 0 : T < 100 ? 1 : 2;
  const panels = [
    { x: 30,  label: 'Solid',  jitter: 2,  spacing: 22, color: '#94A3B8' },
    { x: 220, label: 'Liquid', jitter: 8,  spacing: 26, color: '#3B82F6' },
    { x: 410, label: 'Gas',    jitter: 35, spacing: 50, color: '#EF4444' },
  ];
  return (
    <>
      {panels.map((p, idx) => (
        <g key={p.label} opacity={stateIdx === idx || tEmphIdx === idx ? 1 : 0.35}>
          <rect x={p.x} y={60} width={160} height={260} rx={10} fill="#FAFAF8" stroke="#E5E7EB" strokeWidth={1} />
          <text x={p.x + 80} y={45} textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">{p.label}</text>
          {[...Array(16)].map((_, i) => {
            const col = i % 4;
            const row = Math.floor(i / 4);
            const baseX = p.x + 30 + col * p.spacing;
            const baseY = 110 + row * p.spacing;
            return (
              <motion.circle
                key={`sp-${idx}-${i}`}
                r={9}
                fill={p.color}
                fillOpacity={0.7}
                stroke={p.color}
                strokeWidth={1.2}
                animate={{
                  cx: baseX + (Math.sin(i * 1.7 + idx) * p.jitter),
                  cy: baseY + (Math.cos(i * 2.1 + idx) * p.jitter),
                }}
                transition={{ duration: 1.2, repeat: Infinity, repeatType: 'reverse', delay: i * 0.05 }}
              />
            );
          })}
        </g>
      ))}
      <text x="300" y="380" textAnchor="middle" fontSize="11" fill="#6B6B72">Temperature: {T} °C</text>
    </>
  );
}

function renderEvaporationBoiling(_step, _data, paramValues, currentStep) {
  const T = getParam(paramValues, 'temperature', 60);
  const boiling = T >= 100 || currentStep >= 1;
  return (
    <>
      {/* Beaker outline */}
      <path d="M 180 100 L 180 320 L 420 320 L 420 100" fill="none" stroke="#475569" strokeWidth={2.5} />
      <line x1="180" y1="180" x2="420" y2="180" stroke="#60A5FA" strokeWidth={1.5} strokeDasharray="4 3" />
      {/* Liquid body */}
      <rect x="180" y="180" width="240" height="140" fill="#BFDBFE" fillOpacity="0.6" />
      {/* Surface escapers (evaporation) — always some */}
      {[...Array(4)].map((_, i) => (
        <motion.circle
          key={`evap-${i}`}
          r={4}
          fill="#3B82F6"
          initial={{ cx: 220 + i * 50, cy: 180, opacity: 1 }}
          animate={{ cx: 220 + i * 50 + (i - 2) * 10, cy: 80, opacity: 0 }}
          transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.4, ease: 'easeOut' }}
        />
      ))}
      {/* Boiling bubbles throughout */}
      {boiling && [...Array(8)].map((_, i) => (
        <motion.circle
          key={`boil-${i}`}
          r={6 + (i % 3) * 2}
          fill="url(#chem-bubble-grad)"
          stroke="#3B82F6"
          strokeWidth={1}
          initial={{ cx: 200 + i * 30, cy: 310, opacity: 0.9 }}
          animate={{ cx: 200 + i * 30 + (i - 4) * 6, cy: 190, opacity: 0 }}
          transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.18, ease: 'easeOut' }}
        />
      ))}
      <text x="300" y="360" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E293B">
        {boiling ? 'Boiling: bubbles throughout liquid' : 'Evaporation: only surface particles escape'}
      </text>
      <text x="300" y="378" textAnchor="middle" fontSize="11" fill="#6B6B72">T = {T} °C (water boils at 100)</text>
    </>
  );
}

function renderCondensation(_step, _data, _params, currentStep) {
  // Gas particles slow, cluster, drop as liquid.
  const phase = currentStep; // 0: scattered gas, 1: clustering, 2: liquid drop
  const targets = phase === 0
    ? [...Array(10)].map((_, i) => ({ cx: 120 + (i % 5) * 80, cy: 100 + Math.floor(i / 5) * 50 }))
    : phase === 1
    ? [...Array(10)].map((_, i) => ({ cx: 270 + (i % 5) * 12, cy: 200 + Math.floor(i / 5) * 12 }))
    : [...Array(10)].map((_, i) => ({ cx: 295 + (i % 5) * 5, cy: 290 + Math.floor(i / 5) * 5 }));
  return (
    <>
      {/* Cooled surface */}
      <line x1="80" y1="330" x2="520" y2="330" stroke="#60A5FA" strokeWidth={3} />
      <text x="500" y="350" fontSize="11" fill="#3B82F6">Cool surface</text>
      {targets.map((t, i) => (
        <motion.circle
          key={`cond-${i}`}
          r={7}
          fill="#3B82F6"
          fillOpacity="0.75"
          animate={{ cx: t.cx, cy: t.cy }}
          transition={{ duration: 0.9, ease: EASE, delay: i * 0.04 }}
        />
      ))}
      {phase >= 2 && (
        <ellipse cx="320" cy="305" rx="60" ry="14" fill="#3B82F6" fillOpacity="0.4" />
      )}
    </>
  );
}

function renderMeltingFreezing(_step, _data, paramValues, currentStep) {
  const T = getParam(paramValues, 'temperature', 0);
  // step 0 = solid, 1 = melting, 2 = liquid
  const phase = currentStep;
  const isMelted = phase >= 2 || T > 0;
  return (
    <>
      <text x="300" y="40" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">
        {isMelted ? 'Liquid (loose particles)' : phase === 1 ? 'Melting (lattice loosening)' : 'Solid (rigid lattice)'}
      </text>
      {[...Array(25)].map((_, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const baseX = 230 + col * 30;
        const baseY = 120 + row * 30;
        const jitter = phase === 0 ? 1 : phase === 1 ? 6 : 18;
        return (
          <motion.circle
            key={`mf-${i}`}
            r={11}
            fill="#94A3B8"
            stroke="#475569"
            strokeWidth={1.5}
            animate={{
              cx: baseX + (Math.sin(i * 1.3 + phase) * jitter),
              cy: baseY + (Math.cos(i * 1.7 + phase) * jitter),
            }}
            transition={{ duration: 1.5, repeat: Infinity, repeatType: 'reverse', delay: i * 0.03 }}
          />
        );
      })}
      <text x="300" y="375" textAnchor="middle" fontSize="11" fill="#6B6B72">T = {T} °C</text>
    </>
  );
}

function renderHeatingCurve(_step, _data, _params, currentStep) {
  // Temperature vs heat curve with plateaus at melting and boiling.
  // Step-aware reveal: each step draws more of the line.
  const points = [
    { x: 60,  y: 340, label: 'Solid heating' },
    { x: 160, y: 260, label: 'At melting point' },
    { x: 250, y: 260, label: 'Melting (plateau)' },
    { x: 340, y: 160, label: 'Liquid heating' },
    { x: 420, y: 100, label: 'At boiling point' },
    { x: 510, y: 100, label: 'Boiling (plateau)' },
  ];
  const reveal = Math.min(currentStep + 2, points.length);
  const path = 'M ' + points.slice(0, reveal).map((p) => `${p.x} ${p.y}`).join(' L ');
  return (
    <>
      {/* Axes */}
      <line x1="60" y1="50" x2="60" y2="370" stroke="#475569" strokeWidth={1.5} />
      <line x1="60" y1="370" x2="560" y2="370" stroke="#475569" strokeWidth={1.5} />
      <text x="30" y="55" fontSize="11" fill="#475569">T</text>
      <text x="555" y="385" fontSize="11" fill="#475569">heat →</text>
      <text x="160" y="245" fontSize="10" fill="#6B6B72">m.p.</text>
      <text x="420" y="90" fontSize="10" fill="#6B6B72">b.p.</text>
      <motion.path
        d={path}
        stroke="#3B5BDB"
        strokeWidth={3}
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        key={reveal}
      />
      {points.slice(0, reveal).map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={4} fill="#3B5BDB" />
      ))}
    </>
  );
}

function renderDiffusion(_step, _data, paramValues, currentStep) {
  const T = getParam(paramValues, 'temperature', 25);
  // Two clouds of colored particles; spread radius scales with T and step.
  const spread = Math.min(0.2 + (T / 100) * 0.8 + currentStep * 0.25, 1.4);
  return (
    <>
      {[...Array(12)].map((_, i) => (
        <motion.circle
          key={`d1-${i}`}
          r={6}
          fill="#3B82F6"
          fillOpacity={0.75}
          animate={{
            cx: 180 + (Math.cos(i) * 80 * spread),
            cy: 200 + (Math.sin(i) * 60 * spread),
          }}
          transition={{ duration: 1.2, ease: EASE }}
        />
      ))}
      {[...Array(12)].map((_, i) => (
        <motion.circle
          key={`d2-${i}`}
          r={6}
          fill="#F87171"
          fillOpacity={0.75}
          animate={{
            cx: 420 + (Math.cos(i + 0.5) * 80 * spread),
            cy: 200 + (Math.sin(i + 0.5) * 60 * spread),
          }}
          transition={{ duration: 1.2, ease: EASE }}
        />
      ))}
      <text x="300" y="370" textAnchor="middle" fontSize="11" fill="#6B6B72">T = {T} °C — higher T = faster spread</text>
    </>
  );
}

// =============================================================================
// ATOMIC MODELS
// =============================================================================

function renderDaltonModel(_step, _data, _params, _currentStep) {
  return (
    <>
      <motion.circle
        cx={300} cy={210} r={90}
        fill="#94A3B8"
        animate={{ r: [88, 94, 88] }}
        transition={{ duration: 1.8, repeat: Infinity }}
      />
      <text x="300" y="215" textAnchor="middle" fontSize="16" fontWeight="700" fill="#FFFFFF">Atom</text>
      <text x="300" y="335" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">Indivisible solid sphere</text>
      <text x="300" y="355" textAnchor="middle" fontSize="11" fill="#6B6B72">Dalton (1808)</text>
    </>
  );
}

function renderThomsonModel(_step, _data, _params, _currentStep) {
  // Large positive cloud + embedded electrons drifting.
  const electrons = [...Array(8)].map((_, i) => ({
    id: i, angle: (i / 8) * Math.PI * 2, r: 50 + (i % 3) * 12,
  }));
  return (
    <>
      <circle cx={300} cy={210} r={110} fill="#FBBF24" fillOpacity={0.35} stroke="#F59E0B" strokeWidth={1.5} />
      {electrons.map((e) => (
        <motion.circle
          key={`tm-e-${e.id}`}
          r={7}
          fill="#1E40AF"
          animate={{
            cx: 300 + Math.cos(e.angle) * e.r,
            cy: 210 + Math.sin(e.angle) * e.r,
          }}
          transition={{ duration: 2 + (e.id % 3), repeat: Infinity, repeatType: 'reverse' }}
        />
      ))}
      <text x="300" y="345" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">Plum-pudding atom</text>
      <text x="300" y="362" textAnchor="middle" fontSize="11" fill="#6B6B72">Electrons (blue) in a diffuse positive cloud (yellow)</text>
    </>
  );
}

function renderRutherfordModel(_step, _data, _params, currentStep) {
  // Gold foil right side; alpha particles fly in from left.
  return (
    <>
      <rect x="380" y="60" width="20" height="300" fill="#FCD34D" stroke="#D97706" strokeWidth={1.5} />
      <text x="440" y="50" fontSize="12" fill="#92400E">Gold foil</text>
      {/* Nucleus (tiny) */}
      <circle cx={390} cy={210} r={5} fill="#7C2D12" />
      {currentStep >= 1 && <text x="400" y="200" fontSize="10" fill="#7C2D12">nucleus</text>}
      {/* Alpha particles */}
      {[
        { y: 150, deflect: 0 },
        { y: 200, deflect: 0 },
        { y: 220, deflect: -40 },
        { y: 260, deflect: 0 },
        { y: 210, deflect: 'back' },
      ].map((p, i) => {
        const isBack = p.deflect === 'back';
        const isDef = p.deflect !== 0 && p.deflect !== 'back';
        return (
          <motion.circle
            key={`alpha-${i}`}
            r={4}
            fill="#DC2626"
            initial={{ cx: 60, cy: p.y, opacity: 1 }}
            animate={
              isBack
                ? { cx: 60, cy: p.y - 20, opacity: [1, 1, 0] }
                : isDef
                ? { cx: 540, cy: p.y + p.deflect, opacity: [1, 1, 0] }
                : { cx: 540, cy: p.y, opacity: [1, 1, 0] }
            }
            transition={{ duration: 2.4, delay: i * 0.4, repeat: Infinity, repeatDelay: 0.6, ease: 'linear' }}
          />
        );
      })}
      <text x="60" y="40" fontSize="11" fill="#DC2626">α particles →</text>
      <text x="300" y="385" textAnchor="middle" fontSize="11" fill="#6B6B72">Most pass through; few deflect; rare ones bounce back</text>
    </>
  );
}

function renderBohrModel(_step, _data, paramValues, currentStep) {
  // Nucleus + 3 fixed shells K, L, M. Step transitions: ground → excitation → emission.
  const targetShell = getParam(paramValues, 'excite_to', 2);
  const phase = currentStep; // 0: ground, 1: excitation, 2: emission
  const shells = [60, 95, 130];
  // Single electron we'll track
  const trackShell = phase === 0 ? 0 : phase === 1 ? Math.min(targetShell, 2) : 0;
  const trackR = shells[trackShell];
  return (
    <>
      <defs>
        <radialGradient id="chem-bohr-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Nucleus */}
      <circle cx={300} cy={210} r={20} fill="#7C2D12" />
      <text x={300} y={215} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">N</text>
      {/* Shells */}
      {shells.map((r, i) => (
        <circle key={i} cx={300} cy={210} r={r} fill="none" stroke="#CBD5E1" strokeWidth={1.5} strokeDasharray="3 3" />
      ))}
      <text x={300 + shells[0] + 10} y={213} fontSize="10" fill="#6B6B72">K</text>
      <text x={300 + shells[1] + 10} y={213} fontSize="10" fill="#6B6B72">L</text>
      <text x={300 + shells[2] + 10} y={213} fontSize="10" fill="#6B6B72">M</text>
      {/* Resident electrons on K and L */}
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.circle
          key={`r-${i}`}
          r={6}
          fill="#1E40AF"
          animate={{
            cx: 300 + Math.cos((i / 5) * Math.PI * 2) * (i < 2 ? shells[0] : shells[1]),
            cy: 210 + Math.sin((i / 5) * Math.PI * 2) * (i < 2 ? shells[0] : shells[1]),
          }}
          transition={{ duration: 4 + i, repeat: Infinity, ease: 'linear' }}
        />
      ))}
      {/* Tracked electron */}
      <motion.circle
        cx={300 + trackR}
        cy={210}
        r={8}
        fill="#EF4444"
        animate={{ cx: 300 + trackR, cy: 210 }}
        transition={{ duration: 0.6, ease: EASE }}
      />
      {/* Photon on emission */}
      {phase === 2 && (
        <motion.line
          x1={300 + shells[targetShell]}
          y1={210}
          x2={300 + shells[targetShell] + 120}
          y2={150}
          stroke="#F59E0B"
          strokeWidth={3}
          initial={{ pathLength: 0, opacity: 1 }}
          animate={{ pathLength: 1, opacity: 0 }}
          transition={{ duration: 1.2 }}
        />
      )}
      <text x="300" y="385" textAnchor="middle" fontSize="11" fill="#6B6B72">
        {phase === 0 ? 'Ground state' : phase === 1 ? `Excited to shell ${targetShell + 1}` : 'Photon emitted as electron falls back'}
      </text>
    </>
  );
}

function renderQuantumOrbital(_step, _data, _params, currentStep) {
  // s-orbital sphere cloud + p-orbital dumbbell cloud. Step toggles which is shown.
  const showS = currentStep === 0;
  const showP = currentStep >= 1;
  return (
    <>
      <defs>
        <radialGradient id="chem-orbital-s">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="chem-orbital-p">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
      </defs>
      {showS && (
        <g opacity={showS ? 1 : 0.3}>
          <circle cx={200} cy={210} r={90} fill="url(#chem-orbital-s)" />
          <circle cx={200} cy={210} r={3} fill="#1E293B" />
          <text x={200} y={330} textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">s-orbital</text>
          <text x={200} y={348} textAnchor="middle" fontSize="10" fill="#6B6B72">spherical probability cloud</text>
        </g>
      )}
      {showP && (
        <g opacity={showP ? 1 : 0.3}>
          <ellipse cx={400} cy={150} rx={45} ry={75} fill="url(#chem-orbital-p)" />
          <ellipse cx={400} cy={270} rx={45} ry={75} fill="url(#chem-orbital-p)" />
          <circle cx={400} cy={210} r={3} fill="#1E293B" />
          <text x={400} y={345} textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">p-orbital</text>
          <text x={400} y={363} textAnchor="middle" fontSize="10" fill="#6B6B72">dumbbell cloud (no defined path)</text>
        </g>
      )}
    </>
  );
}

function renderIsotopes(_step, _data, _params, currentStep) {
  // ¹²C, ¹³C, ¹⁴C side-by-side.
  const isos = [
    { mass: 12, n: 6, label: '¹²C', x: 150 },
    { mass: 13, n: 7, label: '¹³C', x: 300 },
    { mass: 14, n: 8, label: '¹⁴C', x: 450 },
  ];
  return (
    <>
      {isos.map((iso, i) => (
        <g key={iso.label} opacity={i <= currentStep + 1 ? 1 : 0.3}>
          <circle cx={iso.x} cy={200} r={45} fill="#FED7AA" stroke="#FB923C" strokeWidth={2} />
          {/* protons (red, 6 each) */}
          {[...Array(6)].map((_, p) => (
            <circle key={`p-${i}-${p}`} cx={iso.x + Math.cos((p/6)*Math.PI*2) * 14} cy={200 + Math.sin((p/6)*Math.PI*2) * 14} r={4} fill="#DC2626" />
          ))}
          {/* neutrons (gray, varies) */}
          {[...Array(iso.n)].map((_, n) => (
            <circle key={`n-${i}-${n}`} cx={iso.x + Math.cos((n/iso.n)*Math.PI*2) * 22} cy={200 + Math.sin((n/iso.n)*Math.PI*2) * 22} r={4} fill="#64748B" />
          ))}
          <text x={iso.x} y={275} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E293B">{iso.label}</text>
          <text x={iso.x} y={293} textAnchor="middle" fontSize="11" fill="#6B6B72">6p + {iso.n}n</text>
        </g>
      ))}
      <text x="300" y="350" textAnchor="middle" fontSize="11" fill="#6B6B72">Same protons → same element. Different neutrons → different mass.</text>
    </>
  );
}

function renderElectronConfiguration(_step, _data, paramValues, _currentStep) {
  // Build up shells based on slider Z (1..20). 2-8-8 filling.
  const Z = Math.round(getParam(paramValues, 'atomic_number', 11));
  const k = Math.min(Z, 2);
  const l = Math.min(Math.max(Z - 2, 0), 8);
  const m = Math.min(Math.max(Z - 10, 0), 8);
  const shells = [60, 100, 140];
  function placeAt(shell, n, total) {
    return [...Array(n)].map((_, i) => ({
      cx: 300 + Math.cos((i / total) * Math.PI * 2) * shells[shell],
      cy: 210 + Math.sin((i / total) * Math.PI * 2) * shells[shell],
    }));
  }
  const all = [
    ...placeAt(0, k, 2),
    ...placeAt(1, l, 8),
    ...placeAt(2, m, 8),
  ];
  return (
    <>
      <circle cx={300} cy={210} r={22} fill="#7C2D12" />
      <text x={300} y={215} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">Z={Z}</text>
      {shells.map((r, i) => (
        <circle key={i} cx={300} cy={210} r={r} fill="none" stroke="#CBD5E1" strokeWidth={1.5} strokeDasharray="3 3" />
      ))}
      {all.map((e, i) => (
        <motion.circle
          key={`e-${Z}-${i}`}
          r={6}
          fill="#1E40AF"
          initial={{ cx: 300, cy: 210, opacity: 0 }}
          animate={{ cx: e.cx, cy: e.cy, opacity: 1 }}
          transition={{ duration: 0.6, delay: i * 0.06, ease: EASE }}
        />
      ))}
      <text x="300" y="375" textAnchor="middle" fontSize="11" fill="#6B6B72">Config: {k},{l}{m ? `,${m}` : ''}</text>
    </>
  );
}

// =============================================================================
// PERIODIC TABLE
// =============================================================================

// Compact 18×7 layout of element symbols with category — used by periodic_table_interactive
// and periodic_trend. Only main-block cells are populated; the f-block sits below.
const PT_DATA = [
  // [period, group, symbol, Z, category]
  [1, 1, 'H', 1, 'nonmetal'], [1, 18, 'He', 2, 'noble'],
  [2, 1, 'Li', 3, 'alkali'], [2, 2, 'Be', 4, 'alkaline'],
  [2, 13, 'B', 5, 'metalloid'], [2, 14, 'C', 6, 'nonmetal'], [2, 15, 'N', 7, 'nonmetal'],
  [2, 16, 'O', 8, 'nonmetal'], [2, 17, 'F', 9, 'halogen'], [2, 18, 'Ne', 10, 'noble'],
  [3, 1, 'Na', 11, 'alkali'], [3, 2, 'Mg', 12, 'alkaline'],
  [3, 13, 'Al', 13, 'posttrans'], [3, 14, 'Si', 14, 'metalloid'], [3, 15, 'P', 15, 'nonmetal'],
  [3, 16, 'S', 16, 'nonmetal'], [3, 17, 'Cl', 17, 'halogen'], [3, 18, 'Ar', 18, 'noble'],
  [4, 1, 'K', 19, 'alkali'], [4, 2, 'Ca', 20, 'alkaline'],
  [4, 3, 'Sc', 21, 'transition'], [4, 4, 'Ti', 22, 'transition'], [4, 5, 'V', 23, 'transition'],
  [4, 6, 'Cr', 24, 'transition'], [4, 7, 'Mn', 25, 'transition'], [4, 8, 'Fe', 26, 'transition'],
  [4, 9, 'Co', 27, 'transition'], [4, 10, 'Ni', 28, 'transition'], [4, 11, 'Cu', 29, 'transition'],
  [4, 12, 'Zn', 30, 'transition'],
  [4, 13, 'Ga', 31, 'posttrans'], [4, 14, 'Ge', 32, 'metalloid'], [4, 15, 'As', 33, 'metalloid'],
  [4, 16, 'Se', 34, 'nonmetal'], [4, 17, 'Br', 35, 'halogen'], [4, 18, 'Kr', 36, 'noble'],
];

function renderPeriodicTableInteractive(_step, _data, _params, currentStep) {
  // Draw the simplified table (up to period 4); highlight a different group each step.
  const cellW = 28;
  const cellH = 24;
  const ox = 30;
  const oy = 80;
  const highlightGroups = [1, 17, 18, 3]; // alkali, halogens, nobles, transition (rotates)
  const highlight = highlightGroups[currentStep % highlightGroups.length];
  return (
    <>
      <text x="300" y="40" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">Periodic Table — periods 1–4</text>
      {PT_DATA.map(([p, g, sym, Z, cat]) => (
        <g key={sym}>
          <rect
            x={ox + (g - 1) * cellW}
            y={oy + (p - 1) * cellH}
            width={cellW - 2}
            height={cellH - 2}
            rx={3}
            fill={PT_CATEGORIES[cat]}
            stroke={g === highlight ? '#1E293B' : '#94A3B8'}
            strokeWidth={g === highlight ? 2 : 0.8}
          />
          <text
            x={ox + (g - 1) * cellW + (cellW - 2) / 2}
            y={oy + (p - 1) * cellH + (cellH - 2) / 2 + 4}
            textAnchor="middle"
            fontSize="9"
            fontWeight="700"
            fill="#1E293B"
          >
            {sym}
          </text>
        </g>
      ))}
      {/* Legend */}
      <g transform="translate(30, 240)">
        {Object.entries(PT_CATEGORIES).map(([key, color], i) => (
          <g key={key} transform={`translate(${(i % 5) * 110}, ${Math.floor(i / 5) * 22})`}>
            <rect width={14} height={14} rx={2} fill={color} stroke="#94A3B8" />
            <text x={20} y={11} fontSize="10" fill="#1E293B">{key}</text>
          </g>
        ))}
      </g>
      <text x="300" y="375" textAnchor="middle" fontSize="11" fill="#6B6B72">Group {highlight} highlighted</text>
    </>
  );
}

function renderPeriodicTrend(_step, _data, paramValues, currentStep) {
  // Show a periodic-table outline + arrows + 3 representative atoms whose
  // size scales with the trend chosen.
  const trend = currentStep % 4; // 0:atomic radius, 1:IE, 2:EN, 3:metallic
  const trendLabels = ['Atomic Radius', 'Ionization Energy', 'Electronegativity', 'Metallic Character'];
  const directionLabel = trend === 0 || trend === 3
    ? 'Increases ↓ down group, decreases → across period'
    : 'Increases → across period, decreases ↓ down group';
  // Representative atoms: Li (small period 2), Na (med period 3), K (large period 4) for group 1
  // and Li, Be, B for period 2.
  const showGroup = getParam(paramValues, 'view', 0) < 0.5;
  const atoms = showGroup
    ? [{ sym: 'Li', period: 2, base: 18 }, { sym: 'Na', period: 3, base: 28 }, { sym: 'K', period: 4, base: 38 }]
    : [{ sym: 'Li', group: 1, base: 38 }, { sym: 'Be', group: 2, base: 30 }, { sym: 'B', group: 13, base: 22 }];
  return (
    <>
      <text x="300" y="40" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E293B">{trendLabels[trend]}</text>
      <text x="300" y="60" textAnchor="middle" fontSize="11" fill="#6B6B72">{directionLabel}</text>
      {atoms.map((a, i) => {
        const r = trend === 0 || trend === 3
          ? a.base
          : (50 - a.base * 0.7);
        const cx = 180 + i * 120;
        const cy = 210;
        return (
          <g key={i}>
            <motion.circle
              animate={{ r }}
              transition={{ duration: 0.8, ease: EASE }}
              cx={cx} cy={cy}
              fill="#BFDBFE"
              stroke="#3B82F6"
              strokeWidth={2}
            />
            <text x={cx} y={cy + 4} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E293B">{a.sym}</text>
          </g>
        );
      })}
      {/* Trend arrow */}
      <Arrow x1={120} y1={310} x2={500} y2={310} color="#3B5BDB" width={2.5} />
      <text x="300" y="335" textAnchor="middle" fontSize="11" fill="#3B5BDB">trend direction</text>
    </>
  );
}

// =============================================================================
// BONDING
// =============================================================================

function renderIonicBond(_step, _data, _params, currentStep) {
  // Steps: 0 neutral atoms, 1 electron transfer, 2 lattice forms.
  if (currentStep <= 1) {
    const phase = currentStep;
    const na = { id: 'na', sym: phase === 0 ? 'Na' : 'Na⁺', cx: 200, cy: 210, r: 38, fill: '#DDD6FE', stroke: '#A78BFA' };
    const cl = { id: 'cl', sym: phase === 0 ? 'Cl' : 'Cl⁻', cx: 400, cy: 210, r: 38, fill: '#BBF7D0', stroke: '#4ADE80' };
    return (
      <>
        <Atom atom={na} />
        <Atom atom={cl} />
        {phase === 1 && (
          <motion.circle
            r={5}
            fill="#1E40AF"
            initial={{ cx: 230, cy: 210, opacity: 1 }}
            animate={{ cx: 370, cy: 210, opacity: 1 }}
            transition={{ duration: 0.9, ease: EASE }}
          />
        )}
        <text x="300" y="320" textAnchor="middle" fontSize="11" fill="#6B6B72">
          {phase === 0 ? 'Sodium has 1 valence electron; chlorine has 7' : 'Na donates e⁻ to Cl → Na⁺ + Cl⁻'}
        </text>
      </>
    );
  }
  // Lattice (3x3)
  const ions = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const isNa = (r + c) % 2 === 0;
      ions.push({
        id: `${r}-${c}`,
        sym: isNa ? 'Na⁺' : 'Cl⁻',
        cx: 220 + c * 60,
        cy: 140 + r * 60,
        r: 24,
        fill: isNa ? '#DDD6FE' : '#BBF7D0',
        stroke: isNa ? '#A78BFA' : '#4ADE80',
      });
    }
  }
  return (
    <>
      {ions.map((a) => <Atom key={a.id} atom={a} />)}
      <text x="300" y="350" textAnchor="middle" fontSize="11" fill="#6B6B72">3D ionic lattice — every Na⁺ surrounded by 6 Cl⁻</text>
    </>
  );
}

function renderCovalentBond(_step, _data, paramValues, currentStep) {
  // Steps: approach → overlap → bond. Slider for bond order.
  const order = Math.max(1, Math.round(getParam(paramValues, 'bond_order', 1)));
  const phase = currentStep; // 0 approach, 1 overlap, 2 bonded
  const baseGap = phase === 0 ? 200 : phase === 1 ? 110 : 90;
  const a = { id: 'a', sym: 'H', cx: 300 - baseGap / 2, cy: 210, r: 32 };
  const b = { id: 'b', sym: 'H', cx: 300 + baseGap / 2, cy: 210, r: 32 };
  return (
    <>
      {phase >= 2 && <BondLine a={a} b={b} count={order} />}
      <Atom atom={a} />
      <Atom atom={b} />
      {phase === 1 && (
        <>
          <circle cx={300 - 30} cy={210} r={4} fill="#1E40AF" />
          <circle cx={300 + 30} cy={210} r={4} fill="#1E40AF" />
        </>
      )}
      <text x="300" y="320" textAnchor="middle" fontSize="11" fill="#6B6B72">
        {phase < 2 ? 'Outer orbitals overlap — electrons are shared' : `Shared pair${order > 1 ? 's' : ''}: ${order} (${['single','double','triple'][order-1]} bond)`}
      </text>
    </>
  );
}

function renderMetallicBond(_step, _data, _params, _currentStep) {
  // 4x4 grid of positive ions + a flowing sea of electrons.
  const ions = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      ions.push({ id: `${r}-${c}`, sym: 'M⁺', cx: 200 + c * 60, cy: 110 + r * 50, r: 22 });
    }
  }
  return (
    <>
      {ions.map((a) => (
        <g key={a.id}>
          <circle cx={a.cx} cy={a.cy} r={a.r} fill="#FED7AA" stroke="#FB923C" strokeWidth={2} />
          <text x={a.cx} y={a.cy + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E293B">M⁺</text>
        </g>
      ))}
      {[...Array(18)].map((_, i) => (
        <motion.circle
          key={`mb-e-${i}`}
          r={4}
          fill="#1E40AF"
          animate={{
            cx: [200 + (i * 40) % 200, 200 + (i * 40 + 80) % 200 + 100],
            cy: [110 + (i % 4) * 50 + 25, 110 + ((i + 2) % 4) * 50 + 25],
          }}
          transition={{ duration: 3 + (i % 4), repeat: Infinity, repeatType: 'reverse', ease: 'linear' }}
        />
      ))}
      <text x="300" y="345" textAnchor="middle" fontSize="11" fill="#6B6B72">Positive ions fixed in lattice; delocalised electrons flow freely</text>
    </>
  );
}

function renderLewisStructure(_step, _data, _params, currentStep) {
  // Central element symbol with dots being added one per step (up to 8 for octet).
  const centerSym = 'O'; // default; renderer should be general but pick a clear example
  const valence = 6;
  const placed = Math.min(currentStep + 2, valence);
  const positions = [
    { x: 300, y: 150 }, { x: 300 - 12, y: 150 },
    { x: 365, y: 210 }, { x: 365, y: 222 },
    { x: 300, y: 280 }, { x: 312, y: 280 },
    { x: 235, y: 210 }, { x: 235, y: 222 },
  ];
  return (
    <>
      <circle cx={300} cy={210} r={50} fill="#FECACA" stroke="#F87171" strokeWidth={2} />
      <text x={300} y={216} textAnchor="middle" fontSize="22" fontWeight="700" fill="#1E293B">{centerSym}</text>
      {positions.slice(0, placed).map((p, i) => (
        <motion.circle
          key={i}
          r={4}
          fill="#1E40AF"
          initial={{ cx: p.x, cy: p.y, opacity: 0 }}
          animate={{ cx: p.x, cy: p.y, opacity: 1 }}
          transition={{ duration: 0.4, delay: i * 0.15 }}
        />
      ))}
      <text x="300" y="345" textAnchor="middle" fontSize="11" fill="#6B6B72">Valence electrons placed one at a time around the symbol</text>
    </>
  );
}

// =============================================================================
// STOICHIOMETRY
// =============================================================================

function renderMoleConcept(_step, _data, paramValues, _currentStep) {
  const n = Math.max(0.5, getParam(paramValues, 'moles', 1));
  const items = [
    { sym: 'C',  mass: 12, color: '#1E293B' },
    { sym: 'H₂O', mass: 18, color: '#3B82F6' },
    { sym: 'CO₂', mass: 44, color: '#475569' },
  ];
  const particleCount = Math.min(Math.round(n * 12), 30);
  return (
    <>
      {items.map((it, i) => (
        <g key={it.sym}>
          {/* container */}
          <path
            d={`M ${100 + i * 170} 100 L ${100 + i * 170} 290 L ${220 + i * 170} 290 L ${220 + i * 170} 100`}
            fill="none" stroke="#475569" strokeWidth={2}
          />
          {/* particles */}
          {[...Array(particleCount)].map((_, p) => {
            const col = p % 4;
            const row = Math.floor(p / 4);
            return (
              <circle
                key={p}
                cx={120 + i * 170 + col * 20}
                cy={280 - row * 16}
                r={5}
                fill={it.color}
                fillOpacity={0.85}
              />
            );
          })}
          <text x={160 + i * 170} y={75} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E293B">{it.sym}</text>
          <text x={160 + i * 170} y={325} textAnchor="middle" fontSize="11" fill="#1E293B">{(n * it.mass).toFixed(1)} g</text>
        </g>
      ))}
      <text x="300" y="370" textAnchor="middle" fontSize="11" fill="#6B6B72">{n} mole(s) → same number of particles, different mass</text>
    </>
  );
}

function renderBalancingEquation(_step, _data, _params, currentStep) {
  // Visualize an unbalanced/balanced equation: H₂ + O₂ → H₂O
  const balanced = currentStep >= 2;
  return (
    <>
      <text x="300" y="80" textAnchor="middle" fontSize="22" fontWeight="700" fill="#1E293B">
        {balanced ? '2H₂ + O₂ → 2H₂O' : 'H₂ + O₂ → H₂O'}
      </text>
      <text x="300" y="105" textAnchor="middle" fontSize="11" fill="#6B6B72">{balanced ? 'balanced' : 'unbalanced'}</text>
      {/* Counts table */}
      <g transform="translate(140, 150)">
        <rect width={320} height={120} rx={8} fill="#FAFAF8" stroke="#E5E7EB" />
        <text x={160} y={22} textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E293B">atom counts</text>
        <text x={70} y={56} textAnchor="middle" fontSize="11" fill="#475569">left</text>
        <text x={250} y={56} textAnchor="middle" fontSize="11" fill="#475569">right</text>
        <text x={20} y={86} fontSize="11" fill="#1E293B">H</text>
        <text x={70} y={86} textAnchor="middle" fontSize="13" fontWeight="700" fill={balanced ? '#0F766E' : '#DC2626'}>{balanced ? 4 : 2}</text>
        <text x={250} y={86} textAnchor="middle" fontSize="13" fontWeight="700" fill={balanced ? '#0F766E' : '#DC2626'}>{balanced ? 4 : 2}</text>
        <text x={20} y={108} fontSize="11" fill="#1E293B">O</text>
        <text x={70} y={108} textAnchor="middle" fontSize="13" fontWeight="700" fill={balanced ? '#0F766E' : '#DC2626'}>2</text>
        <text x={250} y={108} textAnchor="middle" fontSize="13" fontWeight="700" fill={balanced ? '#0F766E' : '#DC2626'}>{balanced ? 2 : 1}</text>
      </g>
      <text x="300" y="320" textAnchor="middle" fontSize="11" fill="#6B6B72">
        {balanced ? 'Coefficients added; atoms balanced on both sides' : 'Atom counts do not match — add coefficients'}
      </text>
    </>
  );
}

function renderLimitingReagent(_step, _data, _params, currentStep) {
  // Two reactant pools combining; one runs out.
  const consumed = Math.min(currentStep + 1, 3);
  const aRemaining = Math.max(0, 4 - consumed * 2);
  const bRemaining = Math.max(0, 8 - consumed * 2);
  const products = consumed * 2;
  return (
    <>
      <text x="150" y="60" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">A (limiting)</text>
      <text x="300" y="60" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">B (excess)</text>
      <text x="470" y="60" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">AB</text>
      {[...Array(aRemaining)].map((_, i) => (
        <circle key={`a-${i}`} cx={150 + (i % 2) * 20 - 10} cy={120 + Math.floor(i / 2) * 20} r={8} fill="#BFDBFE" stroke="#3B82F6" strokeWidth={1.5} />
      ))}
      {[...Array(bRemaining)].map((_, i) => (
        <circle key={`b-${i}`} cx={300 + (i % 2) * 20 - 10} cy={120 + Math.floor(i / 2) * 20} r={8} fill="#FECACA" stroke="#F87171" strokeWidth={1.5} />
      ))}
      {[...Array(products)].map((_, i) => (
        <circle key={`p-${i}`} cx={470 + (i % 2) * 20 - 10} cy={120 + Math.floor(i / 2) * 20} r={10} fill="#C4B5FD" stroke="#A78BFA" strokeWidth={1.5} />
      ))}
      <text x="300" y="345" textAnchor="middle" fontSize="11" fill="#6B6B72">
        {aRemaining === 0 ? 'A is exhausted; B left over' : 'Reaction proceeds — A depletes first'}
      </text>
    </>
  );
}

// =============================================================================
// ENERGETICS
// =============================================================================

function renderEnergyDiagram(_step, _data, paramValues, _currentStep) {
  const catalyst = getParam(paramValues, 'catalyst', 0) >= 0.5;
  const ea = getParam(paramValues, 'activation_energy', 100);
  const humpHeight = (ea / 200) * 120 + (catalyst ? -40 : 0);
  const reactY = 250;
  const prodY = 290;
  const peakY = reactY - humpHeight;
  return (
    <>
      <line x1="60" y1="80" x2="60" y2="350" stroke="#475569" strokeWidth={1.5} />
      <line x1="60" y1="350" x2="560" y2="350" stroke="#475569" strokeWidth={1.5} />
      <text x="30" y="80" fontSize="11" fill="#475569">E</text>
      <text x="555" y="370" fontSize="11" fill="#475569">progress →</text>
      <motion.path
        d={`M 80 ${reactY} L 200 ${reactY} Q 300 ${peakY - 60} 400 ${prodY} L 540 ${prodY}`}
        stroke="#3B5BDB"
        strokeWidth={3}
        fill="none"
        animate={{ d: `M 80 ${reactY} L 200 ${reactY} Q 300 ${peakY - 60} 400 ${prodY} L 540 ${prodY}` }}
        transition={{ duration: 0.7, ease: EASE }}
      />
      <text x="130" y={reactY - 8} fontSize="11" fill="#1E293B">Reactants</text>
      <text x="450" y={prodY - 8} fontSize="11" fill="#1E293B">Products</text>
      <text x="300" y={peakY - 30} textAnchor="middle" fontSize="11" fill="#DC2626">{catalyst ? 'Catalysed Eₐ' : 'Eₐ'}</text>
      <text x="300" y="385" textAnchor="middle" fontSize="11" fill="#6B6B72">
        {catalyst ? 'Catalyst lowers activation energy hump' : 'Reactants must climb the activation hump'}
      </text>
    </>
  );
}

function renderExothermicEndothermic(_step, _data, _params, currentStep) {
  // Two beakers side-by-side. Step toggles which is shown emphasized.
  const showExo = currentStep === 0 || currentStep >= 2;
  const showEndo = currentStep >= 1;
  return (
    <>
      <g opacity={showExo ? 1 : 0.35}>
        <rect x="80" y="160" width="160" height="180" rx="8" fill="#FECACA" stroke="#F87171" strokeWidth={2} />
        <text x="160" y="140" textAnchor="middle" fontSize="13" fontWeight="600" fill="#DC2626">Exothermic</text>
        {/* heat waves out */}
        {[...Array(3)].map((_, i) => (
          <motion.path
            key={`exo-${i}`}
            d={`M ${100 + i * 40} 90 Q ${120 + i * 40} 70 ${140 + i * 40} 90`}
            stroke="#DC2626" strokeWidth={2} fill="none"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
        <text x="160" y="260" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E293B">ΔH &lt; 0</text>
        <text x="160" y="282" textAnchor="middle" fontSize="11" fill="#6B6B72">heat released</text>
      </g>
      <g opacity={showEndo ? 1 : 0.35}>
        <rect x="360" y="160" width="160" height="180" rx="8" fill="#BFDBFE" stroke="#60A5FA" strokeWidth={2} />
        <text x="440" y="140" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1D4ED8">Endothermic</text>
        {/* heat waves in */}
        {[...Array(3)].map((_, i) => (
          <motion.path
            key={`endo-${i}`}
            d={`M ${380 + i * 40} 60 Q ${400 + i * 40} 110 ${420 + i * 40} 60`}
            stroke="#1D4ED8" strokeWidth={2} fill="none"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
        <text x="440" y="260" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E293B">ΔH &gt; 0</text>
        <text x="440" y="282" textAnchor="middle" fontSize="11" fill="#6B6B72">heat absorbed</text>
      </g>
    </>
  );
}

function renderBondEnergy(_step, _data, _params, currentStep) {
  // Bond breaking (energy in, inward arrows) → forming (energy out, outward arrows).
  const breaking = currentStep === 0;
  const forming = currentStep >= 2;
  const a = { id: 'a', sym: 'A', cx: 240, cy: 210, r: 32 };
  const b = { id: 'b', sym: 'B', cx: 360, cy: 210, r: 32 };
  return (
    <>
      {!breaking && <BondLine a={a} b={b} count={forming ? 1 : 2} />}
      {forming && (
        <motion.circle cx={300} cy={210} r={70} fill="#FCD34D" fillOpacity={0.4}
          animate={{ r: [60, 75, 60], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
      )}
      <Atom atom={a} />
      <Atom atom={b} />
      {breaking && (
        <>
          <Arrow x1={170} y1={150} x2={220} y2={195} color="#DC2626" />
          <Arrow x1={430} y1={150} x2={380} y2={195} color="#DC2626" />
          <Arrow x1={170} y1={270} x2={220} y2={225} color="#DC2626" />
          <Arrow x1={430} y1={270} x2={380} y2={225} color="#DC2626" />
          <text x="300" y="320" textAnchor="middle" fontSize="11" fill="#DC2626">Energy absorbed to break the bond</text>
        </>
      )}
      {forming && (
        <>
          <Arrow x1={300} y1={210} x2={180} y2={140} color="#16A34A" />
          <Arrow x1={300} y1={210} x2={420} y2={140} color="#16A34A" />
          <Arrow x1={300} y1={210} x2={180} y2={280} color="#16A34A" />
          <Arrow x1={300} y1={210} x2={420} y2={280} color="#16A34A" />
          <text x="300" y="320" textAnchor="middle" fontSize="11" fill="#16A34A">Energy released as the bond forms</text>
        </>
      )}
      {!breaking && !forming && <text x="300" y="320" textAnchor="middle" fontSize="11" fill="#6B6B72">Atoms separated, ready to react</text>}
    </>
  );
}

// =============================================================================
// EQUILIBRIA
// =============================================================================

function renderDynamicEquilibrium(_step, _data, _params, currentStep) {
  // Forward + reverse arrows with thickness representing rate.
  const fwdThick = currentStep === 0 ? 8 : currentStep === 1 ? 5 : 4;
  const revThick = currentStep === 0 ? 1 : currentStep === 1 ? 3 : 4;
  return (
    <>
      <text x="170" y="200" textAnchor="middle" fontSize="20" fontWeight="700" fill="#1E293B">A + B</text>
      <text x="430" y="200" textAnchor="middle" fontSize="20" fontWeight="700" fill="#1E293B">C + D</text>
      <motion.line x1={230} y1={185} x2={370} y2={185} stroke="#16A34A" animate={{ strokeWidth: fwdThick }} markerEnd="url(#chem-arrow-green)" />
      <motion.line x1={370} y1={215} x2={230} y2={215} stroke="#DC2626" animate={{ strokeWidth: revThick }} markerEnd="url(#chem-arrow-red)" />
      <text x="300" y="170" textAnchor="middle" fontSize="11" fill="#16A34A">forward</text>
      <text x="300" y="240" textAnchor="middle" fontSize="11" fill="#DC2626">reverse</text>
      <text x="300" y="350" textAnchor="middle" fontSize="11" fill="#6B6B72">
        {currentStep === 0 ? 'Forward dominates initially' : currentStep === 1 ? 'Reverse rate climbing' : 'Equal rates — dynamic equilibrium'}
      </text>
    </>
  );
}

function renderLeChatelier(_step, _data, paramValues, currentStep) {
  // Like dynamic_equilibrium but driven by sliders.
  const shift = getParam(paramValues, 'shift', 0); // -1 (left) .. +1 (right)
  const fwd = 4 + Math.max(0, shift) * 6;
  const rev = 4 + Math.max(0, -shift) * 6;
  return (
    <>
      <text x="170" y="200" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1E293B">N₂ + 3H₂</text>
      <text x="430" y="200" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1E293B">2NH₃</text>
      <motion.line x1={250} y1={185} x2={370} y2={185} stroke="#16A34A" animate={{ strokeWidth: fwd }} markerEnd="url(#chem-arrow-green)" />
      <motion.line x1={370} y1={215} x2={250} y2={215} stroke="#DC2626" animate={{ strokeWidth: rev }} markerEnd="url(#chem-arrow-red)" />
      <text x="300" y="350" textAnchor="middle" fontSize="11" fill="#6B6B72">
        {Math.abs(shift) < 0.2 ? 'At equilibrium' : shift > 0 ? 'Shift right — more NH₃' : 'Shift left — more reactants'}
      </text>
    </>
  );
}

function renderReversibleReaction(_step, _data, _params, currentStep) {
  // Simplified — alternating forward/reverse animation.
  const goingFwd = currentStep % 2 === 0;
  const ax = goingFwd ? 200 : 400;
  const bx = goingFwd ? 400 : 200;
  return (
    <>
      <motion.g animate={{ x: 0 }}>
        <text x="170" y="200" textAnchor="middle" fontSize="20" fontWeight="700" fill="#1E293B">A</text>
        <text x="430" y="200" textAnchor="middle" fontSize="20" fontWeight="700" fill="#1E293B">B</text>
      </motion.g>
      <motion.circle r={10} fill="#3B5BDB" animate={{ cx: bx, cy: 200 }} transition={{ duration: 1, ease: EASE }} />
      <text x="300" y="240" textAnchor="middle" fontSize="13" fill="#1E293B">A ⇌ B</text>
      <text x="300" y="335" textAnchor="middle" fontSize="11" fill="#6B6B72">{goingFwd ? 'Forward direction' : 'Reverse direction'}</text>
    </>
  );
}

// =============================================================================
// ACID BASE
// =============================================================================

function renderProtonTransfer(_step, _data, _params, currentStep) {
  // H⁺ animates from acid (HA) to base (B).
  const ha = { id: 'ha', sym: currentStep < 2 ? 'HA' : 'A⁻', cx: 180, cy: 210, r: 38, fill: '#FECACA', stroke: '#F87171' };
  const base = { id: 'b', sym: currentStep < 2 ? 'B' : 'HB⁺', cx: 420, cy: 210, r: 38, fill: '#BFDBFE', stroke: '#60A5FA' };
  return (
    <>
      <Atom atom={ha} />
      <Atom atom={base} />
      {currentStep === 1 && (
        <motion.circle
          r={7}
          fill="#1E40AF"
          initial={{ cx: 210, cy: 210 }}
          animate={{ cx: 390, cy: 210 }}
          transition={{ duration: 1, ease: EASE }}
        />
      )}
      {currentStep >= 1 && <text x="300" y="185" textAnchor="middle" fontSize="13" fill="#1E40AF">H⁺</text>}
      <text x="300" y="320" textAnchor="middle" fontSize="11" fill="#6B6B72">
        {currentStep === 0 ? 'Acid (donor) and base (acceptor)' : currentStep === 1 ? 'Proton transfers from acid to base' : 'Conjugate base A⁻ and conjugate acid HB⁺'}
      </text>
    </>
  );
}

function renderPhScale(_step, _data, paramValues, _currentStep) {
  // 0–14 strip with marker, indicator preview swatch above.
  const ph = Math.max(0, Math.min(14, getParam(paramValues, 'ph', 7)));
  const stripX = 60;
  const stripW = 480;
  const markerX = stripX + (ph / 14) * stripW;
  // Universal indicator color by pH range
  let swatch = '#FCD34D';
  if (ph < 3) swatch = '#DC2626';
  else if (ph < 6) swatch = '#F97316';
  else if (ph < 8) swatch = '#84CC16';
  else if (ph < 11) swatch = '#0EA5E9';
  else swatch = '#7C3AED';
  return (
    <>
      <text x="300" y="50" textAnchor="middle" fontSize="14" fontWeight="600" fill="#1E293B">pH = {ph.toFixed(1)}</text>
      <rect x={285} y={70} width={30} height={30} rx={4} fill={swatch} stroke="#1E293B" />
      <text x="300" y="120" textAnchor="middle" fontSize="11" fill="#6B6B72">universal indicator</text>
      {/* Gradient strip */}
      <defs>
        <linearGradient id="chem-ph-grad" x1="0" x2="1">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="21%" stopColor="#F97316" />
          <stop offset="42%" stopColor="#FCD34D" />
          <stop offset="50%" stopColor="#84CC16" />
          <stop offset="71%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <rect x={stripX} y={200} width={stripW} height={32} fill="url(#chem-ph-grad)" stroke="#1E293B" rx={4} />
      {/* Marker */}
      <motion.polygon
        animate={{ points: `${markerX - 8},194 ${markerX + 8},194 ${markerX},180` }}
        fill="#1E293B"
        transition={{ duration: 0.4, ease: EASE }}
      />
      {/* Ticks */}
      {[0, 2, 4, 7, 10, 12, 14].map((tick) => (
        <g key={tick}>
          <line x1={stripX + (tick / 14) * stripW} y1={232} x2={stripX + (tick / 14) * stripW} y2={240} stroke="#1E293B" />
          <text x={stripX + (tick / 14) * stripW} y={255} textAnchor="middle" fontSize="11" fill="#1E293B">{tick}</text>
        </g>
      ))}
      <text x={stripX} y={290} fontSize="10" fill="#DC2626">acidic</text>
      <text x={stripX + stripW / 2} y={290} textAnchor="middle" fontSize="10" fill="#16A34A">neutral</text>
      <text x={stripX + stripW} y={290} textAnchor="end" fontSize="10" fill="#7C3AED">basic</text>
      <text x="300" y="375" textAnchor="middle" fontSize="11" fill="#6B6B72">HCl (1) · lemon (2) · water (7) · soap (9) · NaOH (14)</text>
    </>
  );
}

function renderNeutralization(_step, _data, _params, currentStep) {
  // H+ and OH- pair into H2O; Na+ Cl- remain as spectators.
  const paired = currentStep >= 1;
  return (
    <>
      <rect x={100} y={80} width={400} height={250} rx={10} fill="#FAFAF8" stroke="#475569" strokeWidth={2} />
      {/* Spectator ions (always) */}
      <g>
        <circle cx={150} cy={140} r={16} fill="#DDD6FE" stroke="#A78BFA" />
        <text x={150} y={144} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">Na⁺</text>
        <circle cx={450} cy={300} r={16} fill="#BBF7D0" stroke="#4ADE80" />
        <text x={450} y={304} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">Cl⁻</text>
      </g>
      {/* H+ and OH- */}
      <motion.circle
        animate={{ cx: paired ? 285 : 220, cy: paired ? 220 : 180 }}
        r={14} fill="#FECACA" stroke="#F87171" transition={{ duration: 0.9, ease: EASE }}
      />
      <text x="220" y="184" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">{paired ? '' : 'H⁺'}</text>
      <motion.circle
        animate={{ cx: paired ? 315 : 380, cy: paired ? 220 : 270 }}
        r={16} fill="#BFDBFE" stroke="#60A5FA" transition={{ duration: 0.9, ease: EASE }}
      />
      <text x="380" y="274" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">{paired ? '' : 'OH⁻'}</text>
      {paired && (
        <text x="300" y="225" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E293B">H₂O</text>
      )}
      <text x="300" y="370" textAnchor="middle" fontSize="11" fill="#6B6B72">
        {paired ? 'H⁺ + OH⁻ → H₂O. Na⁺ + Cl⁻ remain → NaCl' : 'Acid donates H⁺; base donates OH⁻'}
      </text>
    </>
  );
}

function renderIndicatorChange(_step, _data, paramValues, _currentStep) {
  // Three test tubes whose colours depend on pH slider.
  const ph = getParam(paramValues, 'ph', 7);
  const litmus = ph < 7 ? '#DC2626' : '#1D4ED8';
  const phen = ph < 8.3 ? '#FFFFFF' : '#EC4899';
  const meth = ph < 3.1 ? '#DC2626' : ph < 4.4 ? '#F97316' : '#FCD34D';
  const tubes = [
    { x: 150, color: litmus, name: 'litmus' },
    { x: 300, color: phen, name: 'phenolphthalein' },
    { x: 450, color: meth, name: 'methyl orange' },
  ];
  return (
    <>
      {tubes.map((t) => (
        <g key={t.name}>
          <path d={`M ${t.x - 18} 80 L ${t.x - 18} 280 Q ${t.x - 18} 310 ${t.x} 310 Q ${t.x + 18} 310 ${t.x + 18} 280 L ${t.x + 18} 80 Z`} fill="#FAFAF8" stroke="#475569" strokeWidth={1.5} />
          <motion.rect animate={{ fill: t.color }} x={t.x - 16} y={170} width={32} height={138} stroke="none" rx={1} />
          <text x={t.x} y={335} textAnchor="middle" fontSize="11" fill="#1E293B">{t.name}</text>
        </g>
      ))}
      <text x="300" y="50" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">pH = {ph.toFixed(1)}</text>
      <text x="300" y="375" textAnchor="middle" fontSize="11" fill="#6B6B72">Each indicator changes colour at its own pH range</text>
    </>
  );
}

function renderAcidStrength(_step, _data, _params, _currentStep) {
  return (
    <>
      {/* Strong acid beaker */}
      <rect x={80} y={120} width={180} height={200} rx={8} fill="#FEF3C7" stroke="#F59E0B" strokeWidth={2} />
      <text x={170} y={105} textAnchor="middle" fontSize="13" fontWeight="600" fill="#92400E">Strong acid (HCl)</text>
      {[...Array(10)].map((_, i) => (
        <circle key={`s-${i}`} cx={100 + (i % 5) * 32} cy={200 + Math.floor(i / 5) * 60} r={6} fill="#DC2626" />
      ))}
      <text x={170} y={345} textAnchor="middle" fontSize="11" fill="#1E293B">Fully dissociated — all H⁺</text>
      {/* Bulb (bright) */}
      <circle cx={170} cy={70} r={16} fill="#FCD34D" stroke="#EAB308" strokeWidth={2} />
      <motion.circle cx={170} cy={70} r={22} fill="#FCD34D" fillOpacity={0.6}
        animate={{ r: [22, 28, 22], opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }} />
      {/* Weak acid beaker */}
      <rect x={340} y={120} width={180} height={200} rx={8} fill="#FEF3C7" stroke="#F59E0B" strokeWidth={2} />
      <text x={430} y={105} textAnchor="middle" fontSize="13" fontWeight="600" fill="#92400E">Weak acid (CH₃COOH)</text>
      {[...Array(10)].map((_, i) => (
        <circle key={`w-${i}`} cx={360 + (i % 5) * 32} cy={200 + Math.floor(i / 5) * 60} r={6} fill={i < 3 ? '#DC2626' : '#FB923C'} />
      ))}
      <text x={430} y={345} textAnchor="middle" fontSize="11" fill="#1E293B">Partially dissociated — mix of H⁺ and HA</text>
      {/* Bulb (dim) */}
      <circle cx={430} cy={70} r={16} fill="#FCD34D" fillOpacity={0.3} stroke="#EAB308" strokeWidth={2} />
    </>
  );
}

// =============================================================================
// GROUP PROPERTIES & REACTIVITY
// =============================================================================

function renderGroupProperties(_step, data, paramValues, currentStep) {
  // Pick a group; show a column highlight + the chosen element reacting.
  // groupChoice may come from a slider (numeric) or static animation_json
  // (numeric or the string "d" for the transition d-block).
  const raw = paramValues?.group ?? data?.group;
  const groupChoice = raw === 'd' ? 'd' : Math.round(Number(raw)) || 1;
  const groupData = {
    1: { members: ['Li', 'Na', 'K', 'Rb', 'Cs'], demo: 'reacts vigorously with water → H₂ gas' },
    2: { members: ['Be', 'Mg', 'Ca', 'Sr', 'Ba'], demo: 'reacts with acids; Mg burns brightly' },
    17: { members: ['F', 'Cl', 'Br', 'I'], demo: 'F gas, Cl gas, Br liquid, I solid' },
    18: { members: ['He', 'Ne', 'Ar', 'Kr', 'Xe'], demo: 'inert — full outer shell' },
    d: { members: ['Fe', 'Cu', 'Zn', 'Ag', 'Au'], demo: 'variable oxidation states; coloured compounds; catalysts' },
  };
  const g = groupData[groupChoice] ?? groupData[1];
  const heading = groupChoice === 'd' ? 'd-block (Transition metals)' : `Group ${groupChoice}`;
  const showReactivityArrow = groupChoice !== 'd';
  const arrowDir = (typeof groupChoice === 'number' && groupChoice <= 2) ? '↑' : '↓';
  return (
    <>
      <text x="300" y="40" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E293B">{heading}</text>
      {g.members.map((sym, i) => (
        <g key={sym}>
          <rect x={120 + i * 80} y={100} width={56} height={56} rx={6} fill="#FED7AA" stroke="#FB923C" strokeWidth={2} />
          <text x={148 + i * 80} y={134} textAnchor="middle" fontSize="16" fontWeight="700" fill="#1E293B">{sym}</text>
          {/* Reactivity arrows growing down */}
          <motion.line
            x1={148 + i * 80} y1={170} x2={148 + i * 80} y2={170 + (i + 1) * 8}
            stroke="#DC2626" strokeWidth={2 + i * 0.5}
            animate={{ y2: 170 + (i + 1) * 8 }}
          />
        </g>
      ))}
      {showReactivityArrow && (
        <>
          <Arrow x1={150} y1={250} x2={150} y2={340} color="#DC2626" />
          <text x="170" y="295" fontSize="11" fill="#DC2626">reactivity {arrowDir}</text>
        </>
      )}
      <text x="300" y="375" textAnchor="middle" fontSize="11" fill="#6B6B72">{g.demo}</text>
    </>
  );
}

function renderReactivitySeries(_step, _data, _params, currentStep) {
  const metals = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Cu', 'Ag', 'Au'];
  const reactiveWithWater = ['K', 'Na', 'Ca'];
  const reactiveWithAcid = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe'];
  const reagent = currentStep === 0 ? 'water' : currentStep === 1 ? 'dilute acid' : 'oxygen';
  return (
    <>
      <text x="300" y="35" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">Reactivity series — with {reagent}</text>
      {metals.map((m, i) => {
        const reacts = reagent === 'water' ? reactiveWithWater.includes(m) : reagent === 'dilute acid' ? reactiveWithAcid.includes(m) : m !== 'Au';
        return (
          <g key={m}>
            <rect x={200} y={60 + i * 28} width={60} height={22} rx={4} fill="#FED7AA" stroke="#FB923C" />
            <text x={230} y={76 + i * 28} textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E293B">{m}</text>
            <text x={290} y={76 + i * 28} fontSize="11" fill={reacts ? '#16A34A' : '#6B6B72'}>{reacts ? '✓ reacts' : '— no'}</text>
          </g>
        );
      })}
      <Arrow x1={170} y1={60} x2={170} y2={340} color="#DC2626" />
      <text x={140} y={200} fontSize="11" fill="#DC2626">most reactive ↑</text>
    </>
  );
}

// =============================================================================
// ENVIRONMENTAL
// =============================================================================

function renderGreenhouseEffect(_step, _data, paramValues, _currentStep) {
  const ghg = getParam(paramValues, 'ghg_concentration', 1); // 0..2
  const escapeRate = Math.max(0.1, 1 - ghg * 0.4);
  return (
    <>
      {/* Sun */}
      <circle cx={540} cy={70} r={26} fill="#FCD34D" />
      <text x={540} y={75} textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400E">Sun</text>
      {/* Earth */}
      <circle cx={120} cy={330} r={60} fill="#10B981" />
      <text x={120} y={335} textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">Earth</text>
      {/* Atmosphere */}
      <path d="M 60 250 Q 300 200 540 250" fill="none" stroke="#3B82F6" strokeWidth={1} strokeDasharray="4 4" opacity={0.5} />
      {/* GHG molecules */}
      {[...Array(Math.max(3, Math.round(ghg * 6)))].map((_, i) => (
        <g key={`ghg-${i}`}>
          <circle cx={150 + i * 65} cy={230} r={10} fill="#1E293B" />
          <text x={150 + i * 65} y={234} textAnchor="middle" fontSize="9" fill="#FFFFFF">CO₂</text>
        </g>
      ))}
      {/* Incoming visible */}
      {[...Array(3)].map((_, i) => (
        <motion.line
          key={`vis-${i}`}
          x1={500 - i * 20} y1={90 + i * 10} x2={170} y2={310}
          stroke="#FBBF24" strokeWidth={2}
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
      {/* Outgoing IR */}
      {[...Array(4)].map((_, i) => {
        const escapes = i < Math.floor(4 * escapeRate);
        return (
          <motion.line
            key={`ir-${i}`}
            x1={130 + i * 10} y1={290} x2={escapes ? 100 + i * 100 : 200 + i * 60} y2={escapes ? 30 : 240}
            stroke="#DC2626" strokeWidth={2}
            initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
          />
        );
      })}
      <text x="300" y="380" textAnchor="middle" fontSize="11" fill="#6B6B72">GHG ×{ghg.toFixed(1)} — {Math.round((1 - escapeRate) * 100)}% of IR trapped</text>
    </>
  );
}

function renderOzoneLayer(_step, _data, _params, currentStep) {
  // Stratospheric O3 absorbing UV; CFC enters, breaks O3 in chain.
  const phase = currentStep;
  return (
    <>
      <rect x={40} y={40} width={520} height={120} fill="#BFDBFE" fillOpacity={0.3} stroke="#3B82F6" strokeWidth={1} strokeDasharray="3 3" />
      <text x={300} y={30} textAnchor="middle" fontSize="11" fill="#1D4ED8">stratosphere</text>
      {/* Ozone molecules */}
      {[...Array(phase >= 2 ? 4 : 8)].map((_, i) => (
        <g key={`o3-${i}`}>
          <circle cx={80 + i * 60} cy={100} r={14} fill="#3B82F6" />
          <text x={80 + i * 60} y={104} textAnchor="middle" fontSize="9" fill="#FFFFFF">O₃</text>
        </g>
      ))}
      {/* UV rays incoming */}
      {[...Array(4)].map((_, i) => (
        <motion.line
          key={`uv-${i}`}
          x1={100 + i * 100} y1={0} x2={100 + i * 100} y2={90}
          stroke="#7C3AED" strokeWidth={2.5}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.3 }}
        />
      ))}
      {/* CFC molecule */}
      {phase >= 1 && (
        <motion.g
          initial={{ x: 0, y: 0 }}
          animate={{ x: 300, y: 0 }}
          transition={{ duration: 1.5, ease: EASE }}
        >
          <circle cx={80} cy={250} r={18} fill="#1E293B" />
          <text x={80} y={254} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">CFC</text>
        </motion.g>
      )}
      {/* Cl radicals attacking */}
      {phase >= 2 && [...Array(3)].map((_, i) => (
        <motion.line
          key={`cl-${i}`}
          x1={380} y1={250} x2={150 + i * 100} y2={100}
          stroke="#DC2626" strokeWidth={2}
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, delay: i * 0.3 }}
        />
      ))}
      <text x="300" y="370" textAnchor="middle" fontSize="11" fill="#6B6B72">
        {phase === 0 ? 'O₃ absorbs UV — protective shield' : phase === 1 ? 'CFC enters stratosphere' : 'Cl radical destroys O₃ — chain reaction'}
      </text>
    </>
  );
}

function renderAcidRain(_step, _data, _params, currentStep) {
  return (
    <>
      {/* Factory */}
      <rect x={60} y={250} width={120} height={100} fill="#475569" />
      <rect x={95} y={200} width={20} height={50} fill="#475569" />
      <rect x={140} y={220} width={20} height={30} fill="#475569" />
      {/* SO2 smoke */}
      {currentStep >= 0 && [...Array(4)].map((_, i) => (
        <motion.text
          key={`so2-${i}`}
          x={110} y={190 - i * 20}
          fontSize="10" fontWeight="700" fill="#DC2626"
          initial={{ x: 110, y: 200, opacity: 1 }}
          animate={{ x: 110 + 60, y: 100 - i * 10, opacity: 0 }}
          transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.4 }}
        >
          SO₂
        </motion.text>
      ))}
      {/* Cloud */}
      <ellipse cx={350} cy={110} rx={80} ry={30} fill="#94A3B8" />
      <ellipse cx={400} cy={100} rx={50} ry={22} fill="#94A3B8" />
      {/* Acid droplets */}
      {currentStep >= 2 && [...Array(6)].map((_, i) => (
        <motion.path
          key={`drop-${i}`}
          d="M 0 0 Q 4 6 0 12 Q -4 6 0 0 Z"
          fill="#7C3AED"
          initial={{ x: 320 + i * 25, y: 130 }}
          animate={{ x: 320 + i * 25, y: 330 }}
          transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
      {/* Trees / building */}
      <rect x={300} y={310} width={20} height={40} fill="#16A34A" opacity={currentStep < 3 ? 1 : 0.4} />
      <rect x={400} y={300} width={30} height={50} fill="#94A3B8" opacity={currentStep < 3 ? 1 : 0.5} />
      <text x="300" y="385" textAnchor="middle" fontSize="11" fill="#6B6B72">
        SO₂ + H₂O → H₂SO₄ → acid rain damages plants and buildings
      </text>
    </>
  );
}

function renderWaterPollution(_step, _data, _params, currentStep) {
  const polluted = currentStep >= 1;
  return (
    <>
      <text x={170} y={50} textAnchor="middle" fontSize="13" fontWeight="600" fill="#16A34A">Clean water</text>
      <rect x={60} y={70} width={220} height={250} rx={10} fill="#BFDBFE" fillOpacity={0.7} stroke="#3B82F6" strokeWidth={2} />
      <circle cx={130} cy={200} r={10} fill="#10B981" />
      <text x={130} y={204} textAnchor="middle" fontSize="9" fill="#FFFFFF">🐟</text>
      <text x={430} y={50} textAnchor="middle" fontSize="13" fontWeight="600" fill="#DC2626">Polluted water</text>
      <rect x={320} y={70} width={220} height={250} rx={10} fill={polluted ? '#78350F' : '#BFDBFE'} fillOpacity={0.7} stroke={polluted ? '#92400E' : '#3B82F6'} strokeWidth={2} />
      {polluted && [...Array(6)].map((_, i) => (
        <circle key={i} cx={340 + (i % 3) * 60} cy={120 + Math.floor(i / 3) * 80} r={8} fill="#1E293B" opacity={0.7} />
      ))}
      {polluted && [...Array(3)].map((_, i) => (
        <motion.ellipse
          key={`oil-${i}`}
          cx={340 + i * 70} cy={100}
          rx={22} ry={5}
          fill="#000000"
          animate={{ opacity: [0.6, 0.9, 0.6] }}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
        />
      ))}
      <text x="300" y="370" textAnchor="middle" fontSize="11" fill="#6B6B72">Industrial waste, sewage and oil kill aquatic life</text>
    </>
  );
}

// =============================================================================
// HYDROCARBONS
// =============================================================================

function renderHydrocarbonChain(_step, _data, paramValues, _currentStep) {
  const n = Math.max(1, Math.min(4, Math.round(getParam(paramValues, 'carbons', 1))));
  const names = ['Methane (CH₄)', 'Ethane (C₂H₆)', 'Propane (C₃H₈)', 'Butane (C₄H₁₀)'];
  return (
    <>
      <text x="300" y="60" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E293B">{names[n - 1]}</text>
      {[...Array(n)].map((_, i) => {
        const cx = 180 + i * 80;
        return (
          <g key={i}>
            <circle cx={cx} cy={220} r={26} fill="#1E293B" stroke="#475569" strokeWidth={2} />
            <text x={cx} y={224} textAnchor="middle" fontSize="14" fontWeight="700" fill="#FFFFFF">C</text>
            {i > 0 && <line x1={cx - 80 + 26} y1={220} x2={cx - 26} y2={220} stroke="#475569" strokeWidth={2} />}
            {/* H atoms */}
            {[
              { dx: 0, dy: -45 },
              { dx: 0, dy: 45 },
              ...(i === 0 ? [{ dx: -45, dy: 0 }, { dx: 45, dy: 0 }] : []),
              ...(i === n - 1 ? [{ dx: 45, dy: 0 }] : []),
            ].map((h, k) => (
              <g key={k}>
                <line x1={cx} y1={220} x2={cx + h.dx} y2={220 + h.dy} stroke="#475569" strokeWidth={1.5} />
                <circle cx={cx + h.dx} cy={220 + h.dy} r={12} fill="#F8FAFC" stroke="#CBD5E1" />
                <text x={cx + h.dx} y={224 + h.dy} textAnchor="middle" fontSize="10" fill="#1E293B">H</text>
              </g>
            ))}
          </g>
        );
      })}
      <text x="300" y="335" textAnchor="middle" fontSize="11" fill="#6B6B72">CₙH₂ₙ₊₂ — saturated alkane</text>
    </>
  );
}

function renderAlkaneAlkeneAlkyne(_step, _data, paramValues, _currentStep) {
  const order = Math.max(1, Math.min(3, Math.round(getParam(paramValues, 'bond_order', 1))));
  const names = ['Ethane (C₂H₆)', 'Ethene (C₂H₄)', 'Ethyne (C₂H₂)'];
  const c1 = { id: 'c1', sym: 'C', cx: 230, cy: 210, r: 28 };
  const c2 = { id: 'c2', sym: 'C', cx: 370, cy: 210, r: 28 };
  return (
    <>
      <text x="300" y="60" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E293B">{names[order - 1]}</text>
      <BondLine a={c1} b={c2} count={order} color="#475569" />
      <Atom atom={c1} />
      <Atom atom={c2} />
      {/* H atoms: 3 on each carbon for alkane, 2 for alkene, 1 for alkyne */}
      {[0, 1].map((side) => {
        const baseX = side === 0 ? c1.cx : c2.cx;
        const xs = side === 0 ? [-45, 0, 0] : [45, 0, 0];
        const ys = [0, -45, 45];
        const count = order === 1 ? 3 : order === 2 ? 2 : 1;
        return [...Array(count)].map((_, k) => (
          <g key={`h-${side}-${k}`}>
            <line x1={baseX} y1={210} x2={baseX + xs[k]} y2={210 + ys[k]} stroke="#475569" strokeWidth={1.5} />
            <circle cx={baseX + xs[k]} cy={210 + ys[k]} r={12} fill="#F8FAFC" stroke="#CBD5E1" />
            <text x={baseX + xs[k]} y={214 + ys[k]} textAnchor="middle" fontSize="10" fill="#1E293B">H</text>
          </g>
        ));
      })}
      <text x="300" y="320" textAnchor="middle" fontSize="11" fill="#6B6B72">{order === 1 ? 'single C–C bond' : order === 2 ? 'double C=C bond' : 'triple C≡C bond'}</text>
    </>
  );
}

function renderCombustionHydrocarbon(_step, _data, _params, currentStep) {
  // CH4 + 2O2 → CO2 + 2H2O. Differs from generic combustion by showing water vapor.
  const phase = currentStep;
  return (
    <>
      <text x="300" y="40" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E293B">CH₄ + 2O₂ → CO₂ + 2H₂O</text>
      {phase === 0 && (
        <>
          <circle cx={150} cy={210} r={32} fill="#1E293B" />
          <text x={150} y={215} textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">CH₄</text>
          <circle cx={400} cy={170} r={28} fill="#FECACA" />
          <text x={400} y={174} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">O₂</text>
          <circle cx={470} cy={250} r={28} fill="#FECACA" />
          <text x={470} y={254} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">O₂</text>
        </>
      )}
      {phase === 1 && SPARK_DIRS.map((s, i) => (
        <motion.circle
          key={`spk-${i}`} r={5} fill="#FCD34D"
          initial={{ cx: 300, cy: 210, opacity: 1 }}
          animate={{ cx: 300 + s.dx, cy: 210 + s.dy, opacity: 0 }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.05 }}
        />
      ))}
      {phase >= 2 && (
        <>
          <circle cx={200} cy={200} r={30} fill="#475569" />
          <text x={200} y={205} textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">CO₂</text>
          <circle cx={350} cy={170} r={26} fill="#BFDBFE" />
          <text x={350} y={174} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">H₂O</text>
          <circle cx={430} cy={240} r={26} fill="#BFDBFE" />
          <text x={430} y={244} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">H₂O</text>
          {/* water vapor wisps */}
          {[...Array(3)].map((_, i) => (
            <motion.circle key={i} cx={380 + i * 20} cy={130} r={3} fill="#BFDBFE"
              animate={{ y: [-10, -40], opacity: [0.8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }} />
          ))}
        </>
      )}
      <text x="300" y="370" textAnchor="middle" fontSize="11" fill="#6B6B72">Complete combustion → CO₂ + water vapour + heat</text>
    </>
  );
}

function renderIsomers(_step, _data, _params, _currentStep) {
  return (
    <>
      <text x="300" y="40" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">C₄H₁₀ — two isomers, same molecular formula</text>
      {/* n-butane: linear chain */}
      <text x="160" y="80" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E293B">n-butane</text>
      {[0, 1, 2, 3].map((i) => (
        <g key={`nb-${i}`}>
          <circle cx={80 + i * 50} cy={170} r={20} fill="#1E293B" />
          <text x={80 + i * 50} y={174} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">C</text>
          {i < 3 && <line x1={100 + i * 50} y1={170} x2={130 + i * 50} y2={170} stroke="#475569" strokeWidth={2} />}
        </g>
      ))}
      {/* isobutane: branched */}
      <text x="430" y="80" textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E293B">isobutane</text>
      <g>
        <circle cx={430} cy={130} r={20} fill="#1E293B" />
        <text x={430} y={134} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">C</text>
        <circle cx={430} cy={210} r={20} fill="#1E293B" />
        <text x={430} y={214} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">C</text>
        <circle cx={360} cy={250} r={20} fill="#1E293B" />
        <text x={360} y={254} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">C</text>
        <circle cx={500} cy={250} r={20} fill="#1E293B" />
        <text x={500} y={254} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">C</text>
        <line x1={430} y1={150} x2={430} y2={190} stroke="#475569" strokeWidth={2} />
        <line x1={415} y1={222} x2={375} y2={240} stroke="#475569" strokeWidth={2} />
        <line x1={445} y1={222} x2={485} y2={240} stroke="#475569" strokeWidth={2} />
      </g>
      <text x="300" y="335" textAnchor="middle" fontSize="11" fill="#6B6B72">Same atoms — different connectivity → different properties</text>
    </>
  );
}

// =============================================================================
// LAB SKILLS
// =============================================================================

function renderApparatusSetup(_step, _data, _params, currentStep) {
  // Reveal apparatus pieces step-by-step.
  return (
    <>
      <text x="300" y="40" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">Common apparatus</text>
      {/* Tripod + stand */}
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: currentStep >= 0 ? 1 : 0 }} transition={{ duration: 0.5 }}>
        <line x1={100} y1={320} x2={140} y2={260} stroke="#475569" strokeWidth={2} />
        <line x1={180} y1={320} x2={140} y2={260} stroke="#475569" strokeWidth={2} />
        <line x1={70} y1={260} x2={210} y2={260} stroke="#475569" strokeWidth={2} />
        <text x={140} y={345} textAnchor="middle" fontSize="10" fill="#475569">tripod</text>
      </motion.g>
      {/* Bunsen burner */}
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: currentStep >= 1 ? 1 : 0.2 }} transition={{ duration: 0.5 }}>
        <rect x={285} y={280} width={30} height={40} fill="#475569" />
        <motion.path d="M 290 280 Q 295 240 300 220 Q 305 240 310 280 Z" fill="#FB923C"
          animate={{ d: ['M 290 280 Q 295 240 300 220 Q 305 240 310 280 Z', 'M 290 280 Q 295 230 300 210 Q 305 230 310 280 Z'] }}
          transition={{ duration: 0.6, repeat: Infinity, repeatType: 'reverse' }} />
        <text x={300} y={345} textAnchor="middle" fontSize="10" fill="#475569">Bunsen burner</text>
      </motion.g>
      {/* Beaker */}
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: currentStep >= 2 ? 1 : 0.2 }} transition={{ duration: 0.5 }}>
        <path d="M 430 180 L 430 280 L 510 280 L 510 180" fill="none" stroke="#475569" strokeWidth={2} />
        <rect x={432} y={220} width={76} height={58} fill="#BFDBFE" fillOpacity={0.6} />
        <text x={470} y={310} textAnchor="middle" fontSize="10" fill="#475569">beaker</text>
      </motion.g>
    </>
  );
}

function renderTitration(_step, _data, paramValues, _currentStep) {
  const vol = getParam(paramValues, 'volume', 0); // 0..30 mL
  const indicator = vol >= 25 ? '#EC4899' : '#FFFFFF';
  return (
    <>
      {/* Burette */}
      <rect x={285} y={40} width={30} height={170} fill="none" stroke="#475569" strokeWidth={2} />
      <rect x={287} y={42 + (vol / 30) * 170} width={26} height={170 - (vol / 30) * 170} fill="#FCA5A5" />
      <text x={330} y={70} fontSize="11" fill="#475569">acid</text>
      <text x={330} y={85} fontSize="10" fill="#6B6B72">{vol.toFixed(1)} mL added</text>
      {/* Drops */}
      <motion.circle cx={300} cy={215} r={5} fill="#FCA5A5"
        initial={{ cy: 215, opacity: 1 }}
        animate={{ cy: 270, opacity: 0 }}
        transition={{ duration: 0.6, repeat: Infinity }} />
      {/* Flask */}
      <path d="M 240 280 L 280 220 L 320 220 L 360 280 Q 360 340 300 340 Q 240 340 240 280 Z" fill={indicator} stroke="#475569" strokeWidth={2} />
      <text x={300} y={365} textAnchor="middle" fontSize="11" fill="#475569">conical flask + base + indicator</text>
      <text x="300" y="385" textAnchor="middle" fontSize="11" fill="#6B6B72">{vol >= 25 ? 'Endpoint reached — pink flash' : 'Add acid until colour change'}</text>
    </>
  );
}

function renderFlameTest(_step, _data, paramValues, _currentStep) {
  const metal = Math.round(getParam(paramValues, 'metal', 0));
  const metals = [
    { sym: 'Na', color: '#FCD34D', name: 'Sodium', flame: 'yellow' },
    { sym: 'K',  color: '#A78BFA', name: 'Potassium', flame: 'lilac' },
    { sym: 'Cu', color: '#10B981', name: 'Copper', flame: 'green' },
    { sym: 'Ca', color: '#FB923C', name: 'Calcium', flame: 'brick-red' },
    { sym: 'Li', color: '#DC2626', name: 'Lithium', flame: 'crimson' },
    { sym: 'Sr', color: '#EF4444', name: 'Strontium', flame: 'scarlet' },
    { sym: 'Ba', color: '#86EFAC', name: 'Barium', flame: 'pale green' },
    { sym: 'Fe', color: '#F59E0B', name: 'Iron', flame: 'gold sparks' },
  ];
  const m = metals[metal % metals.length];
  return (
    <>
      {/* Bunsen burner */}
      <rect x={285} y={280} width={30} height={60} fill="#475569" />
      {/* Flame */}
      <motion.path
        d="M 285 280 Q 280 220 300 170 Q 320 220 315 280 Z"
        fill={m.color}
        animate={{
          d: ['M 285 280 Q 280 220 300 170 Q 320 220 315 280 Z',
              'M 285 280 Q 275 210 300 160 Q 325 210 315 280 Z']
        }}
        transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
      />
      {/* Wire with sample */}
      <line x1={300} y1={180} x2={400} y2={120} stroke="#475569" strokeWidth={2} />
      <circle cx={400} cy={120} r={8} fill="#1E293B" />
      <text x={415} y={124} fontSize="11" fontWeight="600" fill="#1E293B">{m.sym}</text>
      <text x="300" y="370" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">{m.name} → {m.flame} flame</text>
    </>
  );
}

function renderFiltration(_step, _data, _params, currentStep) {
  return (
    <>
      {/* Funnel */}
      <path d="M 220 100 L 380 100 L 320 220 L 280 220 Z" fill="none" stroke="#475569" strokeWidth={2} />
      {/* Filter paper */}
      <path d="M 240 110 L 360 110 L 315 215 L 285 215 Z" fill="#FAFAF8" stroke="#94A3B8" strokeWidth={1} />
      {/* Mixture in funnel */}
      {currentStep >= 0 && (
        <>
          <rect x={250} y={120} width={100} height={30} fill="#BFDBFE" fillOpacity={0.6} />
          {[...Array(6)].map((_, i) => (
            <circle key={i} cx={265 + i * 12} cy={140} r={4} fill="#475569" />
          ))}
        </>
      )}
      {/* Drops falling */}
      {currentStep >= 1 && [...Array(3)].map((_, i) => (
        <motion.circle key={i} cx={300} cy={230} r={4} fill="#3B82F6"
          initial={{ cy: 230, opacity: 1 }}
          animate={{ cy: 330, opacity: 0 }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.3 }} />
      ))}
      {/* Flask catching filtrate */}
      <path d="M 240 270 Q 240 350 300 350 Q 360 350 360 270 L 360 250 L 240 250 Z" fill="#BFDBFE" fillOpacity={0.4} stroke="#475569" strokeWidth={2} />
      <text x={300} y={385} textAnchor="middle" fontSize="11" fill="#6B6B72">Solid (residue) trapped on paper; liquid (filtrate) collects below</text>
    </>
  );
}

function renderDataPlotting(_step, _data, _params, currentStep) {
  const points = [
    { x: 100, y: 320 }, { x: 180, y: 280 }, { x: 260, y: 230 },
    { x: 340, y: 190 }, { x: 420, y: 140 }, { x: 500, y: 110 },
  ];
  const shown = Math.min(currentStep + 3, points.length);
  return (
    <>
      <line x1={70} y1={70} x2={70} y2={350} stroke="#475569" strokeWidth={1.5} />
      <line x1={70} y1={350} x2={550} y2={350} stroke="#475569" strokeWidth={1.5} />
      <text x={40} y={70} fontSize="11" fill="#475569">y</text>
      <text x={545} y={370} fontSize="11" fill="#475569">x</text>
      {points.slice(0, shown).map((p, i) => (
        <motion.circle
          key={i}
          cx={p.x} cy={p.y} r={5}
          fill="#3B5BDB"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: i * 0.1 }}
        />
      ))}
      {currentStep >= 2 && (
        <motion.line
          x1={70} y1={345} x2={540} y2={100}
          stroke="#DC2626" strokeWidth={2} strokeDasharray="6 3"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1 }}
        />
      )}
      <text x="300" y="380" textAnchor="middle" fontSize="11" fill="#6B6B72">{currentStep >= 2 ? 'Best-fit line drawn — trend revealed' : 'Plotting data points'}</text>
    </>
  );
}

// =============================================================================
// LOCAL TYPES (added because their topics don't fit any §4 catalog entry)
// =============================================================================

function renderConceptMap(_step, _data, _params, currentStep) {
  // Central node + branches fanning out, revealed step by step.
  const branches = [
    { label: 'Physical', x: 150, y: 110 },
    { label: 'Organic', x: 450, y: 110 },
    { label: 'Inorganic', x: 150, y: 310 },
    { label: 'Analytical', x: 450, y: 310 },
    { label: 'Bio', x: 90, y: 210 },
    { label: 'Industrial', x: 510, y: 210 },
  ];
  return (
    <>
      <circle cx={300} cy={210} r={50} fill="#3B5BDB" />
      <text x={300} y={210} textAnchor="middle" dominantBaseline="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">Chemistry</text>
      {branches.map((b, i) => (
        <motion.g
          key={b.label}
          initial={{ opacity: 0 }}
          animate={{ opacity: currentStep >= Math.floor(i / 2) ? 1 : 0.2 }}
          transition={{ duration: 0.5 }}
        >
          <line x1={300} y1={210} x2={b.x} y2={b.y} stroke="#94A3B8" strokeWidth={1.5} />
          <circle cx={b.x} cy={b.y} r={32} fill="#DDD6FE" stroke="#A78BFA" strokeWidth={1.5} />
          <text x={b.x} y={b.y} textAnchor="middle" dominantBaseline="middle" fontSize="11" fontWeight="600" fill="#1E293B">{b.label}</text>
        </motion.g>
      ))}
    </>
  );
}

function renderExoticStates(_step, _data, _params, currentStep) {
  // 4 panels: plasma, supercritical fluid, liquid crystal, graphene/BEC.
  const states = [
    { name: 'Plasma', color: '#A855F7', desc: 'ionised gas' },
    { name: 'Supercritical', color: '#0EA5E9', desc: 'fluid + gas' },
    { name: 'Liquid crystal', color: '#10B981', desc: 'ordered liquid' },
    { name: 'Graphene', color: '#475569', desc: '2D carbon sheet' },
  ];
  return (
    <>
      {states.map((s, i) => (
        <g key={s.name} opacity={currentStep >= i ? 1 : 0.3}>
          <rect x={50 + (i % 2) * 270} y={70 + Math.floor(i / 2) * 150} width={230} height={130} rx={10} fill={s.color} fillOpacity={0.15} stroke={s.color} strokeWidth={2} />
          <text x={50 + (i % 2) * 270 + 115} y={120 + Math.floor(i / 2) * 150} textAnchor="middle" fontSize="14" fontWeight="700" fill={s.color}>{s.name}</text>
          <text x={50 + (i % 2) * 270 + 115} y={145 + Math.floor(i / 2) * 150} textAnchor="middle" fontSize="11" fill="#6B6B72">{s.desc}</text>
          {/* Particles representative */}
          {[...Array(8)].map((_, k) => (
            <circle key={k} cx={70 + (i % 2) * 270 + (k % 4) * 50} cy={170 + Math.floor(i / 2) * 150 + Math.floor(k / 4) * 14} r={4} fill={s.color} />
          ))}
        </g>
      ))}
    </>
  );
}

function renderMatterClassification(_step, _data, _params, currentStep) {
  // 3 columns: element | compound | mixture with characteristic particle patterns.
  return (
    <>
      {[
        { x: 30, label: 'Element', desc: 'one kind of atom', pattern: 'one' },
        { x: 220, label: 'Compound', desc: 'fixed ratio', pattern: 'fixed' },
        { x: 410, label: 'Mixture', desc: 'variable ratio', pattern: 'mix' },
      ].map((col, idx) => (
        <g key={col.label} opacity={currentStep >= idx ? 1 : 0.3}>
          <rect x={col.x} y={70} width={160} height={250} rx={8} fill="#FAFAF8" stroke="#94A3B8" strokeWidth={1} />
          <text x={col.x + 80} y={60} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E293B">{col.label}</text>
          <text x={col.x + 80} y={345} textAnchor="middle" fontSize="11" fill="#6B6B72">{col.desc}</text>
          {[...Array(12)].map((_, k) => {
            const cx = col.x + 25 + (k % 4) * 35;
            const cy = 110 + Math.floor(k / 4) * 50;
            let fill = '#3B82F6';
            if (col.pattern === 'fixed') fill = (k % 2 === 0) ? '#3B82F6' : '#DC2626';
            if (col.pattern === 'mix') fill = (k % 3 === 0) ? '#3B82F6' : (k % 3 === 1) ? '#DC2626' : '#16A34A';
            return <circle key={k} cx={cx} cy={cy} r={9} fill={fill} fillOpacity={0.8} />;
          })}
        </g>
      ))}
    </>
  );
}

function renderAllotropes(_step, _data, _params, currentStep) {
  const forms = [
    { name: 'Diamond', desc: 'tetrahedral 3-D' },
    { name: 'Graphite', desc: 'hexagonal layers' },
    { name: 'C₆₀ Fullerene', desc: 'spherical cage' },
  ];
  const form = forms[currentStep % forms.length];
  return (
    <>
      <text x="300" y="40" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E293B">{form.name} — {form.desc}</text>
      {form.name === 'Diamond' && (
        <g>
          {[
            [{x: 300, y: 130}, {x: 220, y: 250}],
            [{x: 300, y: 130}, {x: 380, y: 250}],
            [{x: 300, y: 130}, {x: 300, y: 310}],
            [{x: 220, y: 250}, {x: 380, y: 250}],
            [{x: 220, y: 250}, {x: 300, y: 310}],
            [{x: 380, y: 250}, {x: 300, y: 310}],
          ].map((seg, i) => (
            <line key={i} x1={seg[0].x} y1={seg[0].y} x2={seg[1].x} y2={seg[1].y} stroke="#475569" strokeWidth={2} />
          ))}
          {[{x:300,y:130},{x:220,y:250},{x:380,y:250},{x:300,y:310}].map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={20} fill="#1E293B" />
              <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">C</text>
            </g>
          ))}
        </g>
      )}
      {form.name === 'Graphite' && (
        <g>
          {[0, 1].map((layer) => {
            const yo = 160 + layer * 80;
            return (
              <g key={layer} opacity={1 - layer * 0.3}>
                {[0,1,2,3,4,5].map((i) => {
                  const cx = 180 + (i % 3) * 80;
                  const cy = yo + (Math.floor(i / 3)) * 30;
                  return (
                    <g key={i}>
                      <circle cx={cx} cy={cy} r={14} fill="#1E293B" />
                      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">C</text>
                    </g>
                  );
                })}
                {[[0,1],[1,2],[3,4],[4,5],[0,3],[1,4],[2,5]].map(([a,b], k) => {
                  const ca = { x: 180 + (a % 3) * 80, y: yo + Math.floor(a / 3) * 30 };
                  const cb = { x: 180 + (b % 3) * 80, y: yo + Math.floor(b / 3) * 30 };
                  return <line key={k} x1={ca.x} y1={ca.y} x2={cb.x} y2={cb.y} stroke="#475569" strokeWidth={1.5} />;
                })}
              </g>
            );
          })}
        </g>
      )}
      {form.name === 'C₆₀ Fullerene' && (
        <g>
          <circle cx={300} cy={220} r={90} fill="none" stroke="#475569" strokeWidth={1.5} />
          {[...Array(12)].map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <g key={i}>
                <circle cx={300 + Math.cos(a) * 80} cy={220 + Math.sin(a) * 80} r={10} fill="#1E293B" />
                <line x1={300 + Math.cos(a) * 80} y1={220 + Math.sin(a) * 80}
                      x2={300 + Math.cos(a + Math.PI / 6) * 80} y2={220 + Math.sin(a + Math.PI / 6) * 80}
                      stroke="#475569" strokeWidth={1.5} />
              </g>
            );
          })}
        </g>
      )}
      <text x="300" y="375" textAnchor="middle" fontSize="11" fill="#6B6B72">Same element, different structure → different properties</text>
    </>
  );
}

function renderParticleSizeComparison(_step, _data, _params, _currentStep) {
  return (
    <>
      {[
        { x: 30, name: 'Solution', size: 3, desc: 'particles &lt; 1 nm — pass through filter' },
        { x: 220, name: 'Colloid', size: 8, desc: '1–1000 nm — Tyndall effect' },
        { x: 410, name: 'Suspension', size: 18, desc: '&gt; 1000 nm — settle, filtered out' },
      ].map((col) => (
        <g key={col.name}>
          <rect x={col.x} y={70} width={160} height={250} rx={8} fill="#BFDBFE" fillOpacity={0.3} stroke="#3B82F6" strokeWidth={1.5} />
          <text x={col.x + 80} y={60} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E293B">{col.name}</text>
          {[...Array(20)].map((_, k) => (
            <circle key={k} cx={col.x + 20 + (k % 5) * 30} cy={100 + Math.floor(k / 5) * 50} r={col.size} fill="#3B5BDB" fillOpacity={0.8} />
          ))}
          <text x={col.x + 80} y={345} textAnchor="middle" fontSize="10" fill="#6B6B72">{col.desc}</text>
        </g>
      ))}
    </>
  );
}

function renderSolubility(_step, _data, paramValues, currentStep) {
  const T = getParam(paramValues, 'temperature', 25);
  const maxDissolved = Math.min(20, Math.round((T / 100) * 25 + 5));
  const adding = currentStep * 8;
  const dissolved = Math.min(adding, maxDissolved);
  const excess = Math.max(0, adding - maxDissolved);
  return (
    <>
      <path d="M 180 100 L 180 320 L 420 320 L 420 100" fill="none" stroke="#475569" strokeWidth={2.5} />
      <rect x={180} y={140} width={240} height={180} fill="#BFDBFE" fillOpacity={0.5} />
      {/* Dissolved particles */}
      {[...Array(dissolved)].map((_, i) => (
        <circle
          key={`d-${i}`}
          cx={195 + (i % 8) * 28}
          cy={160 + Math.floor(i / 8) * 30}
          r={4}
          fill="#7C3AED"
        />
      ))}
      {/* Excess at bottom */}
      {[...Array(excess)].map((_, i) => (
        <circle
          key={`e-${i}`}
          cx={195 + (i % 8) * 28}
          cy={305 - Math.floor(i / 8) * 8}
          r={4}
          fill="#7C3AED"
        />
      ))}
      <text x="300" y="370" textAnchor="middle" fontSize="11" fill="#6B6B72">
        T = {T} °C — dissolved: {dissolved}, excess settled: {excess}
      </text>
    </>
  );
}

function renderCanalRayExperiment(_step, _data, _params, currentStep) {
  // Discharge tube with perforated cathode; canal rays move opposite to cathode rays.
  return (
    <>
      <text x="300" y="40" textAnchor="middle" fontSize="13" fontWeight="600" fill="#1E293B">Goldstein's canal-ray experiment</text>
      {/* Tube */}
      <rect x={60} y={130} width={480} height={130} fill="#FAFAF8" stroke="#475569" strokeWidth={2} />
      {/* Anode (left) */}
      <rect x={70} y={140} width={20} height={110} fill="#FB923C" />
      <text x={80} y={120} textAnchor="middle" fontSize="11" fill="#FB923C">anode (+)</text>
      {/* Perforated cathode (right) */}
      <g transform="translate(490, 140)">
        <rect width={20} height={110} fill="#475569" />
        <rect x={3} y={20} width={14} height={6} fill="#FAFAF8" />
        <rect x={3} y={50} width={14} height={6} fill="#FAFAF8" />
        <rect x={3} y={80} width={14} height={6} fill="#FAFAF8" />
        <text x={10} y={130} textAnchor="middle" fontSize="11" fill="#475569">cathode (−) with holes</text>
      </g>
      {/* Canal rays going backwards through the cathode */}
      {currentStep >= 1 && [...Array(3)].map((_, i) => (
        <motion.circle
          key={`cr-${i}`} r={5} fill="#DC2626"
          initial={{ cx: 470, cy: 160 + i * 30, opacity: 1 }}
          animate={{ cx: 560, cy: 160 + i * 30, opacity: 0 }}
          transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.3 }}
        />
      ))}
      <text x="300" y="320" textAnchor="middle" fontSize="11" fill="#6B6B72">
        {currentStep === 0 ? 'Discharge tube with perforated cathode' : 'Positive rays (protons in H₂) pass through holes behind cathode'}
      </text>
    </>
  );
}

function renderIntermolecularForces(_step, _data, _params, currentStep) {
  // Multiple water-like molecules with dashed H-bond lines.
  const mols = [
    { x: 180, y: 150 }, { x: 360, y: 150 },
    { x: 180, y: 290 }, { x: 360, y: 290 },
  ];
  return (
    <>
      {mols.map((m, i) => (
        <g key={i}>
          <circle cx={m.x} cy={m.y} r={22} fill="#FECACA" stroke="#F87171" strokeWidth={2} />
          <text x={m.x} y={m.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">O</text>
          <circle cx={m.x - 18} cy={m.y + 24} r={12} fill="#F8FAFC" stroke="#CBD5E1" />
          <circle cx={m.x + 18} cy={m.y + 24} r={12} fill="#F8FAFC" stroke="#CBD5E1" />
          <text x={m.x - 18} y={m.y + 28} textAnchor="middle" fontSize="9" fill="#1E293B">H</text>
          <text x={m.x + 18} y={m.y + 28} textAnchor="middle" fontSize="9" fill="#1E293B">H</text>
          <text x={m.x - 30} y={m.y - 18} fontSize="9" fill="#1E40AF">δ⁻</text>
          <text x={m.x + 25} y={m.y + 38} fontSize="9" fill="#DC2626">δ⁺</text>
        </g>
      ))}
      {/* Dashed H-bonds between adjacent molecules */}
      {currentStep >= 1 && [
        [0, 1], [0, 2], [1, 3], [2, 3],
      ].map(([a, b], k) => (
        <line key={k} x1={mols[a].x} y1={mols[a].y} x2={mols[b].x} y2={mols[b].y} stroke="#3B5BDB" strokeWidth={1.5} strokeDasharray="4 3" />
      ))}
      <text x="300" y="360" textAnchor="middle" fontSize="11" fill="#6B6B72">
        Dipole-dipole and hydrogen bonds between separate molecules (weaker than covalent)
      </text>
    </>
  );
}

function renderFormulaDerivation(_step, _data, _params, currentStep) {
  // Worked-example panel: % comp → moles → ratio → formula.
  const rows = [
    { label: '% comp', c: '40.0%', h: '6.7%', o: '53.3%' },
    { label: 'mass / atomic mass', c: '40/12 = 3.33', h: '6.7/1 = 6.7', o: '53.3/16 = 3.33' },
    { label: 'divide by smallest', c: '1', h: '2', o: '1' },
    { label: 'empirical formula', c: 'CH₂O', h: '', o: '' },
  ];
  return (
    <>
      <text x="300" y="40" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E293B">Empirical formula from % composition</text>
      {rows.slice(0, currentStep + 2).map((r, i) => (
        <g key={i}>
          <rect x={50} y={70 + i * 55} width={500} height={45} rx={6} fill="#FAFAF8" stroke="#E5E7EB" />
          <text x={60} y={95 + i * 55} fontSize="11" fontWeight="600" fill="#1E293B">{r.label}</text>
          <text x={200} y={95 + i * 55} fontSize="12" fill="#475569">{r.c}</text>
          <text x={330} y={95 + i * 55} fontSize="12" fill="#475569">{r.h}</text>
          <text x={460} y={95 + i * 55} fontSize="12" fill="#475569">{r.o}</text>
        </g>
      ))}
    </>
  );
}

function renderAtmosphereLayers(_step, _data, _params, currentStep) {
  const layers = [
    { name: 'Exosphere', alt: '700+ km', color: '#0F172A' },
    { name: 'Thermosphere', alt: '85–700 km', color: '#1E40AF' },
    { name: 'Mesosphere', alt: '50–85 km', color: '#3B82F6' },
    { name: 'Stratosphere', alt: '12–50 km', color: '#60A5FA' },
    { name: 'Troposphere', alt: '0–12 km', color: '#BFDBFE' },
  ];
  return (
    <>
      {layers.map((l, i) => (
        <g key={l.name} opacity={currentStep >= i / 2 ? 1 : 0.3}>
          <rect x={80} y={70 + i * 55} width={440} height={50} fill={l.color} fillOpacity={0.6} stroke={l.color} strokeWidth={1.5} />
          <text x={100} y={100 + i * 55} fontSize="13" fontWeight="700" fill="#FFFFFF">{l.name}</text>
          <text x={500} y={100 + i * 55} textAnchor="end" fontSize="11" fill="#FFFFFF">{l.alt}</text>
        </g>
      ))}
      <text x="300" y="370" textAnchor="middle" fontSize="11" fill="#6B6B72">Layers of the atmosphere stack by altitude</text>
    </>
  );
}

function renderFossilFuels(_step, _data, _params, currentStep) {
  return (
    <>
      <rect x={40} y={60} width={520} height={80} fill="#84CC16" fillOpacity={0.3} />
      <text x={300} y={100} textAnchor="middle" fontSize="11" fill="#1E293B">surface (plants → biomass)</text>
      <rect x={40} y={140} width={520} height={80} fill="#A16207" fillOpacity={0.4} />
      <text x={300} y={180} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">coal seam</text>
      <rect x={40} y={220} width={520} height={70} fill="#1E293B" fillOpacity={0.7} />
      <text x={300} y={260} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">petroleum reservoir</text>
      <rect x={40} y={290} width={520} height={60} fill="#475569" fillOpacity={0.7} />
      <text x={300} y={325} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">natural gas (mostly CH₄)</text>
      <text x="300" y="380" textAnchor="middle" fontSize="11" fill="#6B6B72">Formed over millions of years from compressed organic matter</text>
    </>
  );
}

function renderCrystallization(_step, _data, _params, currentStep) {
  // Saturated solution cooling, crystals nucleate and grow.
  const crystals = currentStep === 0 ? 0 : currentStep === 1 ? 3 : 10;
  return (
    <>
      <path d="M 180 100 L 180 320 L 420 320 L 420 100" fill="none" stroke="#475569" strokeWidth={2.5} />
      <rect x={180} y={150} width={240} height={170} fill="#BFDBFE" fillOpacity={0.4} />
      {[...Array(crystals)].map((_, i) => (
        <motion.rect
          key={i}
          x={195 + (i % 5) * 45} y={300 - Math.floor(i / 5) * 18}
          width={16} height={16}
          fill="#A78BFA" stroke="#7C3AED" strokeWidth={1.5}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: i * 0.08 }}
        />
      ))}
      <text x="300" y="380" textAnchor="middle" fontSize="11" fill="#6B6B72">
        {currentStep === 0 ? 'Hot saturated solution' : currentStep === 1 ? 'Cooling → nuclei form' : 'Crystals grow and settle'}
      </text>
    </>
  );
}

function renderScientificMethodFlow(_step, _data, _params, currentStep) {
  const nodes = [
    { x: 90, y: 200, label: 'Observe' },
    { x: 240, y: 200, label: 'Hypothesize' },
    { x: 390, y: 200, label: 'Experiment' },
    { x: 540, y: 200, label: 'Conclude' },
  ];
  return (
    <>
      {nodes.map((n, i) => (
        <motion.g key={i} opacity={currentStep >= i ? 1 : 0.3}>
          <rect x={n.x - 50} y={n.y - 30} width={100} height={60} rx={10} fill="#DDD6FE" stroke="#A78BFA" strokeWidth={2} />
          <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1E293B">{n.label}</text>
        </motion.g>
      ))}
      {[0, 1, 2].map((i) => (
        <Arrow key={i} x1={nodes[i].x + 55} y1={200} x2={nodes[i + 1].x - 55} y2={200} color="#A78BFA" />
      ))}
      <text x="300" y="320" textAnchor="middle" fontSize="11" fill="#6B6B72">Iterative cycle — observations refine hypotheses</text>
    </>
  );
}

// =============================================================================
// Dispatch map
// =============================================================================
const RENDERERS = {
  // Existing
  combustion_reaction: renderCombustionReaction,
  acid_base: renderAcidBase,
  displacement: renderDisplacement,
  // Reactions
  synthesis: renderSynthesis,
  decomposition: renderDecomposition,
  precipitation: renderPrecipitation,
  // States
  states_particles: renderStatesParticles,
  evaporation_boiling: renderEvaporationBoiling,
  condensation: renderCondensation,
  melting_freezing: renderMeltingFreezing,
  heating_curve: renderHeatingCurve,
  diffusion: renderDiffusion,
  // Atomic
  dalton_model: renderDaltonModel,
  thomson_model: renderThomsonModel,
  rutherford_model: renderRutherfordModel,
  bohr_model: renderBohrModel,
  quantum_orbital: renderQuantumOrbital,
  isotopes: renderIsotopes,
  electron_configuration: renderElectronConfiguration,
  // Periodic
  periodic_table_interactive: renderPeriodicTableInteractive,
  periodic_trend: renderPeriodicTrend,
  // Bonding
  ionic_bond: renderIonicBond,
  covalent_bond: renderCovalentBond,
  metallic_bond: renderMetallicBond,
  lewis_structure: renderLewisStructure,
  // Stoichiometry
  mole_concept: renderMoleConcept,
  balancing_equation: renderBalancingEquation,
  limiting_reagent: renderLimitingReagent,
  // Energetics
  energy_diagram: renderEnergyDiagram,
  exothermic_endothermic: renderExothermicEndothermic,
  bond_energy: renderBondEnergy,
  // Equilibria
  dynamic_equilibrium: renderDynamicEquilibrium,
  le_chatelier: renderLeChatelier,
  reversible_reaction: renderReversibleReaction,
  // Acid base
  proton_transfer: renderProtonTransfer,
  ph_scale: renderPhScale,
  neutralization: renderNeutralization,
  indicator_change: renderIndicatorChange,
  acid_strength: renderAcidStrength,
  // Group / periodic
  group_properties: renderGroupProperties,
  reactivity_series: renderReactivitySeries,
  // Environmental
  greenhouse_effect: renderGreenhouseEffect,
  ozone_layer: renderOzoneLayer,
  acid_rain: renderAcidRain,
  water_pollution: renderWaterPollution,
  // Hydrocarbons
  hydrocarbon_chain: renderHydrocarbonChain,
  alkane_alkene_alkyne: renderAlkaneAlkeneAlkyne,
  combustion_hydrocarbon: renderCombustionHydrocarbon,
  isomers: renderIsomers,
  // Lab
  apparatus_setup: renderApparatusSetup,
  titration: renderTitration,
  flame_test: renderFlameTest,
  filtration: renderFiltration,
  data_plotting: renderDataPlotting,
  // Local
  concept_map: renderConceptMap,
  exotic_states: renderExoticStates,
  matter_classification: renderMatterClassification,
  allotropes: renderAllotropes,
  particle_size_comparison: renderParticleSizeComparison,
  solubility: renderSolubility,
  canal_ray_experiment: renderCanalRayExperiment,
  intermolecular_forces: renderIntermolecularForces,
  formula_derivation: renderFormulaDerivation,
  atmosphere_layers: renderAtmosphereLayers,
  fossil_fuels: renderFossilFuels,
  crystallization: renderCrystallization,
  scientific_method_flow: renderScientificMethodFlow,
};

// Set of types this template knows how to render — exported for TemplateSelector.
export const CHEMISTRY_TYPE_SET = new Set(Object.keys(RENDERERS));

// =============================================================================
// Component
// =============================================================================

export function ChemistryTemplate({ data, currentStep = 0, paramValues = {} }) {
  const type = data?.type ?? 'combustion_reaction';
  const step = data?.steps?.[currentStep];
  const render = RENDERERS[type] ?? RENDERERS.combustion_reaction;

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
            <radialGradient id="chem-bubble-grad" cx="35%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#BFDBFE" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.4" />
            </radialGradient>
            <marker id="chem-arrow-green" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M 0 0 L 8 4 L 0 8 Z" fill="#16A34A" />
            </marker>
            <marker id="chem-arrow-red" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M 0 0 L 8 4 L 0 8 Z" fill="#DC2626" />
            </marker>
          </defs>
          {render(step, data, paramValues, currentStep)}
        </svg>
      </div>

      {/* Step label */}
      {step?.label && (
        <div className="border-t border-border/40 bg-surface/80 px-6 py-3 text-center backdrop-blur-sm">
          <p className="font-display text-sm font-semibold tracking-tight text-ink">{step.label}</p>
          {step.text && <p className="mt-0.5 text-xs text-ink-muted">{step.text}</p>}
        </div>
      )}
    </div>
  );
}

export default ChemistryTemplate;
