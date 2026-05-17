import { motion } from 'framer-motion';

// =============================================================================
// BiologyTemplate
// -----------------------------------------------------------------------------
// Single SVG canvas (viewBox 0 0 600 400) dispatched to a per-type renderer.
// Covers all 23 animation types for Class 9 Biology Chapters 1–3.
// Color palette, easing, and SVG standards match the global motion guidelines.
// =============================================================================

const EASE = [0.22, 1, 0.36, 1];
const DUR  = 0.75;

// ── Biology color palette ─────────────────────────────────────────────────────
const EM  = { fill: '#d1fae5', stroke: '#10b981', dark: '#047857' }; // emerald
const GR  = { fill: '#dcfce7', stroke: '#22c55e', dark: '#15803d' }; // green
const RE  = { fill: '#fee2e2', stroke: '#dc2626', dark: '#991b1b' }; // red
const BL  = { fill: '#dbeafe', stroke: '#2563eb', dark: '#1e40af' }; // blue
const AM  = { fill: '#fef3c7', stroke: '#f59e0b', dark: '#b45309' }; // amber
const PU  = { fill: '#ede9fe', stroke: '#8b5cf6', dark: '#6d28d9' }; // purple
const TE  = { fill: '#ccfbf1', stroke: '#14b8a6', dark: '#0f766e' }; // teal
const RO  = { fill: '#fce7f3', stroke: '#ec4899', dark: '#be185d' }; // rose
const ZN  = { fill: '#f4f4f5', stroke: '#a1a1aa', dark: '#52525b' }; // zinc
const INK = '#1a1a1f';
const MUT = '#6b7280';

// ── Shared helpers ────────────────────────────────────────────────────────────

function FadeIn({ delay = 0, y = 6, children }) {
  return (
    <motion.g
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DUR, delay, ease: EASE }}
    >
      {children}
    </motion.g>
  );
}

function DrawPath({ d, color = MUT, width = 1.8, delay = 0, dash }) {
  return (
    <motion.path
      d={d} stroke={color} strokeWidth={width} fill="none"
      strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray={dash}
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 0.55, delay, ease: 'easeOut' }}
    />
  );
}

function Arrow({ x1, y1, x2, y2, color = MUT, width = 2, delay = 0, dash }) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const ux = dx / len, uy = dy / len;
  const hs = 7;
  const hx = x2 - ux * hs, hy = y2 - uy * hs;
  const nx = -uy * (hs * 0.5), ny = ux * (hs * 0.5);
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay }}>
      <motion.line
        x1={x1} y1={y1} x2={hx} y2={hy}
        stroke={color} strokeWidth={width} strokeDasharray={dash}
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 0.45, delay, ease: 'easeOut' }}
      />
      <polygon points={`${x2},${y2} ${hx + nx},${hy + ny} ${hx - nx},${hy - ny}`} fill={color} />
    </motion.g>
  );
}

function Label({ x, y, text, fontSize = 11, color = INK, anchor = 'middle', delay = 0, bold = true }) {
  return (
    <motion.text
      x={x} y={y} textAnchor={anchor} dominantBaseline="middle"
      fontSize={fontSize} fontWeight={bold ? '700' : '400'} fill={color}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      transition={{ duration: 0.4, delay, ease: EASE }}
    >
      {text}
    </motion.text>
  );
}

function Pill({ cx, cy, label, pal = EM, fontSize = 10, delay = 0, w }) {
  const pw = w ?? (label.length * 6.5 + 20);
  return (
    <motion.g initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay, ease: EASE }}
      style={{ transformOrigin: `${cx}px ${cy}px`, transformBox: 'fill-box' }}>
      <rect x={cx - pw / 2} y={cy - 11} width={pw} height={22} rx={11} fill={pal.fill} stroke={pal.stroke} strokeWidth={1.5} />
      <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle" fontSize={fontSize} fontWeight="700" fill={pal.dark ?? pal.stroke}>{label}</text>
    </motion.g>
  );
}

function NodeBox({ x, y, w = 120, h = 34, label, sub, pal = EM, active = true, delay = 0, rx = 10 }) {
  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: active ? 1 : 0.3, scale: 1 }}
      transition={{ duration: 0.5, delay, ease: EASE }}
      style={{ transformOrigin: `${x + w / 2}px ${y + h / 2}px`, transformBox: 'fill-box' }}
    >
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={pal.fill} stroke={pal.stroke} strokeWidth={2} />
      <text x={x + w / 2} y={y + h / 2 - (sub ? 5 : 0)} textAnchor="middle" dominantBaseline="middle" fontSize={11} fontWeight="700" fill={INK}>{label}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 9} textAnchor="middle" dominantBaseline="middle" fontSize={9} fill={MUT}>{sub}</text>}
    </motion.g>
  );
}

// =============================================================================
// CHAPTER 1 — THE SCIENCE OF BIOLOGY (7 types)
// =============================================================================

// ── biology_branches ─────────────────────────────────────────────────────────
const BRANCH_NODES = [
  { label: 'Zoology',      angle: -90,  pal: EM },
  { label: 'Botany',       angle: -30,  pal: GR },
  { label: 'Microbiology', angle:  30,  pal: TE },
  { label: 'Ecology',      angle:  90,  pal: BL },
  { label: 'Genetics',     angle:  150, pal: PU },
  { label: 'Anatomy',      angle:  210, pal: AM },
];

function renderBiologyBranches(_step, _data, _p, cs) {
  const cx = 300, cy = 200, r = 138;
  const count = cs === 0 ? 0 : Math.min(cs, BRANCH_NODES.length);
  return (
    <>
      {BRANCH_NODES.slice(0, count).map((b, i) => {
        const rad = (b.angle * Math.PI) / 180;
        const bx = cx + r * Math.cos(rad), by = cy + r * Math.sin(rad);
        return (
          <motion.g key={i}>
            <motion.line x1={cx} y1={cy} x2={bx} y2={by} stroke={b.pal.stroke} strokeWidth={2.5}
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: i * 0.09, ease: EASE }} />
            <motion.g initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.08 + i * 0.09, ease: EASE }}
              style={{ transformOrigin: `${bx}px ${by}px`, transformBox: 'fill-box' }}>
              <circle cx={bx} cy={by} r={40} fill={b.pal.fill} stroke={b.pal.stroke} strokeWidth={2} />
              <text x={bx} y={by + 1} textAnchor="middle" dominantBaseline="middle" fontSize={9.5} fontWeight="700" fill={b.pal.dark}>{b.label}</text>
            </motion.g>
          </motion.g>
        );
      })}
      <motion.circle cx={cx} cy={cy} r={54} fill={EM.fill} stroke={EM.stroke} strokeWidth={3}
        animate={{ filter: ['drop-shadow(0 0 0px #10b981)', 'drop-shadow(0 0 8px #10b981)', 'drop-shadow(0 0 0px #10b981)'] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }} />
      <text x={cx} y={cy - 5} textAnchor="middle" dominantBaseline="middle" fontSize={15} fontWeight="700" fill={EM.dark}>Biology</text>
      <text x={cx} y={cx === 300 ? cy + 11 : cy} textAnchor="middle" dominantBaseline="middle" fontSize={8.5} fill={MUT}>The Science of Life</text>
    </>
  );
}

// ── relation_other_sciences ───────────────────────────────────────────────────
function renderRelationOtherSciences(_step, _data, _p, cs) {
  const circles = [
    { cx: 240, cy: 200, pal: EM,  label: 'Biology',   lx: 175, ly: 200 },
    { cx: 360, cy: 140, pal: BL,  label: 'Physics',   lx: 400, ly: 110 },
    { cx: 360, cy: 260, pal: AM,  label: 'Chemistry', lx: 400, ly: 290 },
  ];
  const overlaps = [
    { label: 'Biophysics',        x: 305, y: 162, active: cs >= 1, pal: TE  },
    { label: 'Biochemistry',      x: 305, y: 238, active: cs >= 2, pal: RO  },
    { label: 'Molecular\nBiology',x: 320, y: 200, active: cs >= 3, pal: PU  },
  ];
  return (
    <>
      {circles.map((c, i) => (
        <FadeIn key={i} delay={i * 0.15}>
          <circle cx={c.cx} cy={c.cy} r={90} fill={c.pal.fill} stroke={c.pal.stroke} strokeWidth={2.5} opacity={0.75} />
          <text x={c.lx} y={c.ly} textAnchor="middle" dominantBaseline="middle" fontSize={12} fontWeight="700" fill={c.pal.dark}>{c.label}</text>
        </FadeIn>
      ))}
      {overlaps.map((o, i) => (
        o.active && (
          <motion.g key={i} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: EASE }}
            style={{ transformOrigin: `${o.x}px ${o.y}px`, transformBox: 'fill-box' }}>
            {o.label.split('\n').map((ln, j) => (
              <text key={j} x={o.x} y={o.y + j * 13} textAnchor="middle" dominantBaseline="middle" fontSize={9.5} fontWeight="700" fill={o.pal.dark ?? o.pal.stroke}>{ln}</text>
            ))}
          </motion.g>
        )
      ))}
    </>
  );
}

// ── careers_biology ───────────────────────────────────────────────────────────
const CAREER_CARDS = [
  { emoji: '🩺', title: 'Medicine',      desc: 'MBBS · Surgeon / Physician',     pal: RE },
  { emoji: '🌾', title: 'Agriculture',   desc: 'B.Sc Agri · Crop Scientist',     pal: GR },
  { emoji: '🌲', title: 'Forestry',      desc: 'B.Sc Forestry · Ecologist',      pal: EM },
  { emoji: '🧬', title: 'Biotechnology', desc: 'B.Sc Biotech · Genetic Engineer', pal: PU },
];

function renderCareersBiology(_step, _data, _p, cs) {
  const cw = 230, ch = 150, gap = 20;
  const startX = (600 - (cw * 2 + gap)) / 2;
  const startY = (400 - (ch * 2 + gap)) / 2;
  return (
    <>
      {CAREER_CARDS.map((c, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        const x = startX + col * (cw + gap);
        const y = startY + row * (ch + gap);
        const active = i < cs || cs >= CAREER_CARDS.length;
        return (
          <motion.g key={i}
            initial={{ opacity: 0, y: 18 }} animate={{ opacity: active ? 1 : 0.2, y: 0 }}
            transition={{ duration: 0.55, delay: i * 0.12, ease: EASE }}>
            <rect x={x} y={y} width={cw} height={ch} rx={14}
              fill={active ? c.pal.fill : ZN.fill}
              stroke={active ? c.pal.stroke : ZN.stroke} strokeWidth={2} />
            <text x={x + 22} y={y + 38} fontSize={28}>{c.emoji}</text>
            <text x={x + 58} y={y + 40} dominantBaseline="middle" fontSize={13} fontWeight="700" fill={INK}>{c.title}</text>
            <foreignObject x={x + 14} y={y + 60} width={cw - 28} height={70}>
              <div style={{ fontSize: '10px', color: MUT, lineHeight: 1.45 }}>{c.desc}</div>
            </foreignObject>
          </motion.g>
        );
      })}
    </>
  );
}

// ── quranic_instructions ──────────────────────────────────────────────────────
function renderQuranicInstructions(_step, _data, _p, cs) {
  const VERSES = [
    { ar: 'وَجَعَلْنَا مِنَ الْمَاءِ كُلَّ شَيْءٍ حَيٍّ', en: 'We made every living thing from water', ref: 'Al-Anbiya 21:30' },
    { ar: 'ثُمَّ خَلَقْنَا النُّطْفَةَ عَلَقَةً فَخَلَقْنَا الْعَلَقَةَ مُضْغَةً', en: 'Then fashioned We the drop a clot, then the clot a little lump, then bones, then flesh', ref: 'Al-Mominoon 23:14' },
  ];
  const vIdx = Math.min(cs, VERSES.length - 1);
  const v = VERSES[vIdx];

  // Right side: water drop (cs 0) → cell outline (cs 1+)
  const showCell = cs >= 1;
  return (
    <>
      {/* divider */}
      <line x1={300} y1={40} x2={300} y2={360} stroke={EM.stroke} strokeWidth={1} strokeDasharray="6 4" />

      {/* Left: verse */}
      <motion.g key={`verse-${vIdx}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }}>
        <text x={148} y={130} textAnchor="middle" fontSize={13} fontFamily="'Noto Nastaliq Urdu', serif" fill={INK} direction="rtl">{v.ar}</text>
        <foreignObject x={20} y={155} width={256} height={130}>
          <div style={{ fontSize: '12px', color: INK, textAlign: 'center', lineHeight: 1.55, fontWeight: '600' }}>"{v.en}"</div>
        </foreignObject>
        <text x={148} y={310} textAnchor="middle" fontSize={9.5} fill={MUT}>{v.ref}</text>
      </motion.g>

      {/* Right: water drop → cell */}
      {!showCell && (
        <motion.g animate={{ y: [0, -5, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}>
          <DrawPath d="M 450 120 Q 490 160 490 200 Q 490 250 450 270 Q 410 250 410 200 Q 410 160 450 120 Z" color={BL.stroke} width={2.5} delay={0.2} />
          <circle cx={450} cy={210} r={28} fill={BL.fill} opacity={0.6} />
          <text x={450} y={335} textAnchor="middle" fontSize={10} fill={BL.dark}>Water Droplet</text>
        </motion.g>
      )}
      {showCell && (
        <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: EASE }}
          style={{ transformOrigin: '450px 200px', transformBox: 'fill-box' }}>
          <ellipse cx={450} cy={200} rx={72} ry={58} fill={EM.fill} stroke={EM.stroke} strokeWidth={2.5} />
          <ellipse cx={450} cy={200} rx={24} ry={20} fill={AM.fill} stroke={AM.stroke} strokeWidth={2} />
          <text x={450} y={268} textAnchor="middle" fontSize={10} fill={EM.dark} fontWeight="700">Cell</text>
        </motion.g>
      )}
    </>
  );
}

// ── science_collaboration ─────────────────────────────────────────────────────
// Jigsaw-style: Biology + CS + Genetics converge → Human Genome Project
function renderScienceCollaboration(_step, _data, _p, cs) {
  const pieces = [
    { label: 'Biology',     fromX: 100, fromY: 90,  toX: 240, toY: 195, pal: EM },
    { label: 'Comp. Sci',   fromX: 500, fromY: 90,  toX: 360, toY: 195, pal: BL },
    { label: 'Genetics',    fromX: 300, fromY: 340, toX: 300, toY: 235, pal: PU },
  ];
  return (
    <>
      {pieces.map((p, i) => {
        const joined = cs > i;
        const x = joined ? p.toX : p.fromX;
        const y = joined ? p.toY : p.fromY;
        return (
          <motion.g key={i} animate={{ x: x - p.fromX, y: y - p.fromY }} transition={{ duration: DUR, delay: i * 0.2, ease: EASE }}>
            <rect x={p.fromX - 54} y={p.fromY - 26} width={108} height={52} rx={12}
              fill={p.pal.fill} stroke={p.pal.stroke} strokeWidth={2.5} />
            <text x={p.fromX} y={p.fromY + 1} textAnchor="middle" dominantBaseline="middle" fontSize={11} fontWeight="700" fill={p.pal.dark}>{p.label}</text>
          </motion.g>
        );
      })}
      {cs >= 3 && (
        <motion.g initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: EASE }}
          style={{ transformOrigin: '300px 80px', transformBox: 'fill-box' }}>
          <rect x={166} y={56} width={268} height={50} rx={14} fill={AM.fill} stroke={AM.stroke} strokeWidth={2} />
          <text x={300} y={81} textAnchor="middle" dominantBaseline="middle" fontSize={12} fontWeight="700" fill={AM.dark}>🧬 Human Genome Project</text>
        </motion.g>
      )}
    </>
  );
}

// ── biological_method_steps ───────────────────────────────────────────────────
const METHOD_NODES = [
  { label: 'Problem',      x: 300, y: 38,  pal: RO },
  { label: 'Observations', x: 300, y: 102, pal: EM },
  { label: 'Hypothesis',   x: 300, y: 166, pal: GR },
  { label: 'Deduction',    x: 300, y: 230, pal: TE },
  { label: 'Experiment',   x: 300, y: 294, pal: BL },
  { label: 'Results',      x: 300, y: 358, pal: AM },
];

function renderBiologicalMethodSteps(_step, _data, _p, cs) {
  return (
    <>
      {METHOD_NODES.map((n, i) => {
        if (i >= cs + 1) return null;
        return (
          <NodeBox key={i} x={n.x - 72} y={n.y - 14} w={144} h={28} label={n.label} pal={n.pal}
            active={i <= cs} delay={i * 0.1} />
        );
      })}
      {METHOD_NODES.slice(0, cs).map((n, i) => (
        <Arrow key={`a-${i}`} x1={n.x} y1={n.y + 14} x2={METHOD_NODES[i + 1].x} y2={METHOD_NODES[i + 1].y - 14}
          color={EM.stroke} width={2} delay={0.15 + i * 0.1} />
      ))}
      {/* Rejection loop: Results → Hypothesis (if hypothesis fails, revise) */}
      {cs >= 5 && (
        <>
          <DrawPath d="M 372 358 Q 510 262 372 166" color={RE.stroke} width={2} delay={0.2} dash="6 4" />
          <Pill cx={500} cy={262} label="Revise" pal={RE} delay={0.4} />
        </>
      )}
    </>
  );
}

// ── malaria_experiment ────────────────────────────────────────────────────────
function renderMalariaExperiment(_step, _data, _p, cs) {
  return (
    <>
      {/* divider */}
      <line x1={300} y1={20} x2={300} y2={380} stroke={ZN.stroke} strokeWidth={2} />

      {/* LEFT — Control */}
      <FadeIn delay={0.1}>
        <text x={150} y={45} textAnchor="middle" fontSize={11} fontWeight="700" fill={EM.dark}>Control Group</text>
        {/* sparrow silhouette (simple ellipse body) */}
        <ellipse cx={150} cy={175} rx={38} ry={24} fill={AM.fill} stroke={AM.stroke} strokeWidth={2} />
        <circle cx={180} cy={160} r={14} fill={AM.fill} stroke={AM.stroke} strokeWidth={2} />
        <line x1={148} y1={195} x2={135} y2={230} stroke={AM.stroke} strokeWidth={2.5} strokeLinecap="round" />
        <line x1={158} y1={197} x2={165} y2={230} stroke={AM.stroke} strokeWidth={2.5} strokeLinecap="round" />
        <text x={150} y={252} textAnchor="middle" fontSize={10} fill={MUT}>No mosquito</text>
      </FadeIn>
      {cs >= 3 && (
        <FadeIn delay={0.1}>
          <text x={150} y={305} textAnchor="middle" fontSize={28}>✅</text>
          <text x={150} y={345} textAnchor="middle" fontSize={10} fill={EM.dark} fontWeight="700">Sparrow stays healthy</text>
        </FadeIn>
      )}

      {/* RIGHT — Experimental */}
      <FadeIn delay={0.2}>
        <text x={450} y={45} textAnchor="middle" fontSize={11} fontWeight="700" fill={RE.dark}>Experimental Group</text>
        {/* sparrow */}
        <ellipse cx={450} cy={175} rx={38} ry={24} fill={AM.fill} stroke={AM.stroke} strokeWidth={2} />
        <circle cx={480} cy={160} r={14} fill={AM.fill} stroke={AM.stroke} strokeWidth={2} />
        <line x1={448} y1={195} x2={435} y2={230} stroke={AM.stroke} strokeWidth={2.5} strokeLinecap="round" />
        <line x1={458} y1={197} x2={465} y2={230} stroke={AM.stroke} strokeWidth={2.5} strokeLinecap="round" />
      </FadeIn>

      {/* Mosquito (cs >= 1) */}
      {cs >= 1 && (
        <motion.g animate={{ x: [0, -8, 0] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}>
          <FadeIn delay={0.15}>
            <ellipse cx={430} cy={105} rx={14} ry={8} fill={ZN.fill} stroke={ZN.stroke} strokeWidth={1.5} />
            <line x1={416} y1={100} x2={390} y2={90} stroke={ZN.stroke} strokeWidth={1} />
            <line x1={444} y1={100} x2={462} y2={88} stroke={ZN.stroke} strokeWidth={1} />
            <line x1={430} y1={113} x2={430} y2={130} stroke={ZN.stroke} strokeWidth={1} strokeLinecap="round" />
            <text x={450} y={80} fontSize={9} fill={MUT}>Culex (Ross, 1880s)</text>
          </FadeIn>
        </motion.g>
      )}

      {/* Bite pulse (cs >= 2) */}
      {cs >= 2 && (
        <motion.circle cx={470} cy={158} r={7}
          fill={RE.fill} stroke={RE.stroke} strokeWidth={2}
          animate={{ r: [5, 9, 5], opacity: [1, 0.4, 1] }}
          transition={{ duration: 1.1, repeat: Infinity }} />
      )}

      {/* Plasmodium cells (cs >= 2) */}
      {cs >= 2 && (
        <FadeIn delay={0.2}>
          <text x={450} y={260} textAnchor="middle" fontSize={9.5} fill={RE.dark} fontWeight="700">Plasmodium multiplying</text>
          {[0, 1, 2, 3, 4].map((j) => (
            <motion.circle key={j} cx={398 + j * 14} cy={285} r={6}
              fill={RE.fill} stroke={RE.stroke} strokeWidth={1.5}
              initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: j * 0.1, ease: EASE }} />
          ))}
        </FadeIn>
      )}

      {cs >= 3 && (
        <FadeIn delay={0.1}>
          <text x={450} y={340} textAnchor="middle" fontSize={28}>❌</text>
          <text x={450} y={375} textAnchor="middle" fontSize={10} fill={RE.dark} fontWeight="700">Sparrow infected</text>
        </FadeIn>
      )}
    </>
  );
}

// =============================================================================
// CHAPTER 2 — BIODIVERSITY (8 types)
// =============================================================================

// ── biodiversity_importance ───────────────────────────────────────────────────
function renderBiodiversityImportance(_step, _data, _p, cs) {
  // Ecosystem scene: tree(s), deer, lion
  // cs 0: balanced · cs 1: plant removed · cs 2: deer count drops · cs 3: lion weakens
  const treeOpacity  = cs >= 1 ? 0.2 : 1;
  const deer2Opacity = cs >= 2 ? 0 : 1;
  const lionOpacity  = cs >= 3 ? 0.4 : 1;
  const scaleVal     = cs >= 3 ? 0.75 : 1;

  return (
    <>
      {/* Ground */}
      <rect x={0} y={330} width={600} height={70} fill="#f0fdf4" />
      <line x1={0} y1={330} x2={600} y2={330} stroke={EM.stroke} strokeWidth={1.5} />

      {/* Tree */}
      <motion.g animate={{ opacity: treeOpacity }} transition={{ duration: DUR }}>
        <rect x={188} y={260} width={24} height={70} rx={4} fill={AM.dark} />
        <ellipse cx={200} cy={230} rx={52} ry={48} fill={EM.stroke} />
        <ellipse cx={200} cy={215} rx={36} ry={32} fill={GR.stroke} />
      </motion.g>
      {cs >= 1 && (
        <FadeIn delay={0.1}>
          <text x={200} y={195} textAnchor="middle" fontSize={20}>❌</text>
          <text x={200} y={380} textAnchor="middle" fontSize={9} fill={RE.dark}>Plant removed</text>
        </FadeIn>
      )}

      {/* Deer 1 */}
      <motion.g animate={{ opacity: 1 }} transition={{ duration: DUR }}>
        <ellipse cx={340} cy={318} rx={30} ry={16} fill={AM.fill} stroke={AM.stroke} strokeWidth={1.5} />
        <circle cx={365} cy={307} r={11} fill={AM.fill} stroke={AM.stroke} strokeWidth={1.5} />
      </motion.g>

      {/* Deer 2 (disappears at cs 2) */}
      <motion.g animate={{ opacity: deer2Opacity }} transition={{ duration: DUR }}>
        <ellipse cx={305} cy={322} rx={26} ry={14} fill={AM.fill} stroke={AM.stroke} strokeWidth={1.5} />
        <circle cx={326} cy={313} r={10} fill={AM.fill} stroke={AM.stroke} strokeWidth={1.5} />
      </motion.g>

      {/* Lion */}
      <motion.g animate={{ opacity: lionOpacity, scale: scaleVal }}
        transition={{ duration: DUR }}
        style={{ transformOrigin: '480px 305px', transformBox: 'fill-box' }}>
        <ellipse cx={478} cy={318} rx={36} ry={18} fill={RE.fill} stroke={RE.stroke} strokeWidth={1.5} />
        <circle cx={507} cy={304} r={14} fill={RE.fill} stroke={RE.stroke} strokeWidth={1.5} />
      </motion.g>

      {/* Balance scale (corner) */}
      <FadeIn delay={0.1}>
        <line x1={68} y1={60} x2={68} y2={120} stroke={ZN.stroke} strokeWidth={2} />
        <motion.line
          x1={30} y1={80} x2={106} y2={80}
          stroke={ZN.stroke} strokeWidth={2}
          animate={{ rotate: cs >= 2 ? 18 : 0 }}
          transition={{ duration: DUR }}
          style={{ transformOrigin: '68px 80px', transformBox: 'fill-box' }} />
        <circle cx={40} cy={85} r={10} fill={EM.fill} stroke={EM.stroke} strokeWidth={1.5} />
        <circle cx={96} cy={85} r={10} fill={RE.fill} stroke={RE.stroke} strokeWidth={1.5} />
        <text x={68} y={148} textAnchor="middle" fontSize={8.5} fill={MUT}>Ecosystem Balance</text>
      </FadeIn>
    </>
  );
}

// ── aims_classification ───────────────────────────────────────────────────────
const ORGANISMS = [
  { emoji: '🐟', label: 'Animals',  bx: 440, by: 295, startX: 160, startY: 85  },
  { emoji: '🍄', label: 'Fungi',    bx: 150, by: 295, startX: 480, startY: 100 },
  { emoji: '🌳', label: 'Plants',   bx: 150, by: 175, startX: 70,  startY: 300 },
  { emoji: '🦠', label: 'Bacteria', bx: 440, by: 175, startX: 520, startY: 290 },
];

const CLASS_BOXES = [
  { label: 'Plants',   x: 68,  y: 120, w: 164, h: 100, pal: GR },
  { label: 'Animals',  x: 368, y: 120, w: 164, h: 100, pal: BL },
  { label: 'Fungi',    x: 68,  y: 240, w: 164, h: 100, pal: AM },
  { label: 'Bacteria', x: 368, y: 240, w: 164, h: 100, pal: EM },
];

function renderAimsClassification(_step, _data, _p, cs) {
  const sorted = cs >= 2;
  return (
    <>
      {cs >= 1 && CLASS_BOXES.map((b, i) => (
        <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: i * 0.1 }}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={10} fill={b.pal.fill} stroke={b.pal.stroke} strokeWidth={2} strokeDasharray="6 4" />
          <text x={b.x + b.w / 2} y={b.y + 16} textAnchor="middle" fontSize={10} fontWeight="700" fill={b.pal.dark}>{b.label}</text>
        </motion.g>
      ))}
      {ORGANISMS.map((o, i) => {
        const tx = sorted ? o.bx : o.startX;
        const ty = sorted ? o.by : o.startY;
        return (
          <motion.g key={i} animate={{ x: tx - o.startX, y: ty - o.startY }} transition={{ duration: DUR, delay: i * 0.12, ease: EASE }}>
            <text x={o.startX} y={o.startY} textAnchor="middle" dominantBaseline="middle" fontSize={26}>{o.emoji}</text>
          </motion.g>
        );
      })}
    </>
  );
}

// ── taxonomic_hierarchy ───────────────────────────────────────────────────────
const TAX_TIERS = [
  { label: 'Domain', sub: 'Eukarya',    w: 500, pal: PU },
  { label: 'Kingdom', sub: 'Animalia',  w: 430, pal: BL },
  { label: 'Phylum', sub: 'Chordata',   w: 364, pal: TE },
  { label: 'Class', sub: 'Mammalia',    w: 300, pal: EM },
  { label: 'Order', sub: 'Primates',    w: 238, pal: GR },
  { label: 'Family', sub: 'Hominidae',  w: 178, pal: AM },
  { label: 'Genus', sub: 'Homo',        w: 122, pal: RE },
  { label: 'Species', sub: 'H. sapiens',w: 68,  pal: RO },
];

function renderTaxonomicHierarchy(_step, _data, _p, cs) {
  const tierH = 38, gap = 4, startY = 22;
  return (
    <>
      {TAX_TIERS.map((t, i) => {
        if (i > cs) return null;
        const y = startY + i * (tierH + gap);
        const x = (600 - t.w) / 2;
        const active = i === cs;
        return (
          <motion.g key={i} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: i * 0.08, ease: EASE }}>
            <rect x={x} y={y} width={t.w} height={tierH} rx={8}
              fill={active ? t.pal.stroke : t.pal.fill}
              stroke={t.pal.stroke} strokeWidth={active ? 2.5 : 1.5} />
            <text x={300} y={y + tierH / 2 - 5} textAnchor="middle" dominantBaseline="middle"
              fontSize={11} fontWeight="700" fill={active ? '#fff' : INK}>{t.label}</text>
            <text x={300} y={y + tierH / 2 + 8} textAnchor="middle" dominantBaseline="middle"
              fontSize={9} fill={active ? 'rgba(255,255,255,0.85)' : MUT}
              fontStyle={t.label === 'Species' ? 'italic' : 'normal'}>{t.sub}</text>
          </motion.g>
        );
      })}
    </>
  );
}

// ── history_classification ────────────────────────────────────────────────────
const HIST_MILESTONES = [
  { year: '350 BC', name: 'Aristotle',  detail: '2 groups: Plants & Animals', pal: AM },
  { year: '1758',   name: 'Linnaeus',   detail: 'Binomial system · 7 ranks',  pal: EM },
  { year: '1969',   name: 'Whittaker', detail: '5-Kingdom system',            pal: BL },
  { year: '1977',   name: 'Woese',     detail: '3-Domain system',             pal: PU },
];

function renderHistoryClassification(_step, _data, _p, cs) {
  const lineY = 220, startX = 80, endX = 520;
  const xs = [startX, 226, 374, endX];
  return (
    <>
      {/* Timeline line */}
      <DrawPath d={`M ${startX} ${lineY} L ${endX} ${lineY}`} color={ZN.stroke} width={2.5} delay={0} />

      {HIST_MILESTONES.map((m, i) => {
        if (i > cs) return null;
        const x = xs[i];
        const above = i % 2 === 0;
        const cardY = above ? lineY - 130 : lineY + 30;
        return (
          <motion.g key={i} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: i * 0.15, ease: EASE }}
            style={{ transformOrigin: `${x}px ${lineY}px`, transformBox: 'fill-box' }}>
            {/* connector */}
            <line x1={x} y1={lineY} x2={x} y2={above ? lineY - 22 : lineY + 22}
              stroke={m.pal.stroke} strokeWidth={2} />
            {/* dot */}
            <circle cx={x} cy={lineY} r={9} fill={m.pal.stroke} />
            {/* card */}
            <rect x={x - 72} y={cardY} width={144} height={90} rx={10}
              fill={m.pal.fill} stroke={m.pal.stroke} strokeWidth={2} />
            <text x={x} y={cardY + 20} textAnchor="middle" fontSize={10} fontWeight="700" fill={m.pal.dark}>{m.year}</text>
            <text x={x} y={cardY + 38} textAnchor="middle" fontSize={12} fontWeight="700" fill={INK}>{m.name}</text>
            <foreignObject x={x - 62} y={cardY + 50} width={124} height={36}>
              <div style={{ fontSize: '9px', color: MUT, textAlign: 'center', lineHeight: 1.4 }}>{m.detail}</div>
            </foreignObject>
          </motion.g>
        );
      })}
    </>
  );
}

// ── five_kingdoms ─────────────────────────────────────────────────────────────
const KINGDOMS = [
  { label: 'Monera',   sub: 'Prokaryote · no nucleus',       angle: -90,  pal: AM, r: 76 },
  { label: 'Protista', sub: 'Unicellular eukaryote',         angle: -18,  pal: TE, r: 76 },
  { label: 'Fungi',    sub: 'Absorptive heterotroph',        angle:  54,  pal: RO, r: 76 },
  { label: 'Plantae',  sub: 'Photosynthetic autotroph',      angle: 126,  pal: EM, r: 76 },
  { label: 'Animalia', sub: 'Ingestive heterotroph',         angle: 198,  pal: BL, r: 76 },
];

function renderFiveKingdoms(_step, _data, _p, cs) {
  const cx = 300, cy = 205, orb = 130;
  return (
    <>
      {KINGDOMS.map((k, i) => {
        const rad = (k.angle * Math.PI) / 180;
        const kx = cx + orb * Math.cos(rad), ky = cy + orb * Math.sin(rad);
        const active = i === (cs - 1);
        return (
          <motion.g key={i}
            animate={{ scale: active ? 1.15 : 1, opacity: cs === 0 ? 0.55 : (active ? 1 : 0.5) }}
            transition={{ duration: 0.45, ease: EASE }}
            style={{ transformOrigin: `${kx}px ${ky}px`, transformBox: 'fill-box' }}>
            <circle cx={kx} cy={ky} r={k.r}
              fill={active ? k.pal.stroke : k.pal.fill}
              stroke={k.pal.stroke} strokeWidth={active ? 3 : 2} />
            <text x={kx} y={ky - 10} textAnchor="middle" dominantBaseline="middle"
              fontSize={11.5} fontWeight="700" fill={active ? '#fff' : INK}>{k.label}</text>
            {active && (
              <foreignObject x={kx - 62} y={ky + 2} width={124} height={36}>
                <div style={{ fontSize: '9px', color: 'rgba(255,255,255,0.9)', textAlign: 'center', lineHeight: 1.4 }}>{k.sub}</div>
              </foreignObject>
            )}
          </motion.g>
        );
      })}
    </>
  );
}

// ── domains_of_life ───────────────────────────────────────────────────────────
const DOMAINS = [
  {
    label: 'Archaea', bg: '#fefce8', border: AM.stroke,
    features: ['Prokaryote', 'No peptidoglycan wall', 'Extreme habitats'],
    cellFill: AM.fill, cellStroke: AM.stroke, x: 50,
  },
  {
    label: 'Bacteria', bg: '#fff7ed', border: RE.stroke,
    features: ['Prokaryote', 'Peptidoglycan wall', 'Flagella present'],
    cellFill: RE.fill, cellStroke: RE.stroke, x: 210,
  },
  {
    label: 'Eukarya', bg: '#f5f3ff', border: PU.stroke,
    features: ['Eukaryote', 'True nucleus', 'Membrane organelles'],
    cellFill: PU.fill, cellStroke: PU.stroke, x: 370,
  },
];

function renderDomainsOfLife(_step, _data, _p, cs) {
  return (
    <>
      {DOMAINS.map((d, i) => {
        if (i > cs) return null;
        const pw = 168, ph = 310, py = 45;
        return (
          <motion.g key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: DUR, delay: i * 0.2, ease: EASE }}>
            <rect x={d.x} y={py} width={pw} height={ph} rx={14} fill={d.bg} stroke={d.border} strokeWidth={2.5} />
            <text x={d.x + pw / 2} y={py + 22} textAnchor="middle" fontSize={13} fontWeight="700" fill={d.border}>{d.label}</text>
            {/* simplified cell */}
            <ellipse cx={d.x + pw / 2} cy={py + 100} rx={46} ry={38} fill={d.cellFill} stroke={d.cellStroke} strokeWidth={2} />
            {i === 2 && <ellipse cx={d.x + pw / 2} cy={py + 100} rx={16} ry={14} fill={PU.stroke} stroke="#6d28d9" strokeWidth={1.5} />}
            {d.features.map((f, j) => (
              <text key={j} x={d.x + pw / 2} y={py + 175 + j * 22} textAnchor="middle" fontSize={9.5} fill={INK}>• {f}</text>
            ))}
          </motion.g>
        );
      })}
    </>
  );
}

// ── viruses_prions ────────────────────────────────────────────────────────────
function renderVirusesPrions(_step, _data, _p, cs) {
  const showBacteriophage = cs >= 0;
  const showCoronavirus   = cs <= 1;
  const showZoom          = cs >= 2;
  const showInjection     = cs >= 3;

  return (
    <>
      {/* Bacteriophage */}
      {showBacteriophage && !showZoom && (
        <FadeIn delay={0.1}>
          {/* hexagonal head */}
          <polygon points="190,80 230,58 270,80 270,124 230,146 190,124"
            fill={BL.fill} stroke={BL.stroke} strokeWidth={2.5} />
          <text x={230} y={103} textAnchor="middle" dominantBaseline="middle" fontSize={9} fontWeight="700" fill={BL.dark}>DNA</text>
          {/* tail */}
          <line x1={230} y1={146} x2={230} y2={200} stroke={ZN.stroke} strokeWidth={3} />
          {/* tail fibers */}
          {[-30, -15, 0, 15, 30].map((dx, i) => (
            <line key={i} x1={230} y1={200} x2={230 + dx * 2} y2={228} stroke={ZN.stroke} strokeWidth={1.5} />
          ))}
          <text x={230} y={260} textAnchor="middle" fontSize={10} fontWeight="700" fill={BL.dark}>Bacteriophage</text>
        </FadeIn>
      )}

      {/* Coronavirus (cs 0-1 only) */}
      {showCoronavirus && (
        <FadeIn delay={0.2}>
          <circle cx={420} cy={150} r={58} fill={RE.fill} stroke={RE.stroke} strokeWidth={2.5} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => {
            const rad = (a * Math.PI) / 180;
            const tx = 420 + 58 * Math.cos(rad), ty = 150 + 58 * Math.sin(rad);
            return <ellipse key={i} cx={tx} cy={ty} rx={8} ry={5} fill={RE.stroke} transform={`rotate(${a} ${tx} ${ty})`} />;
          })}
          <text x={420} y={150} textAnchor="middle" dominantBaseline="middle" fontSize={9} fontWeight="700" fill={RE.dark}>RNA</text>
          <text x={420} y={242} textAnchor="middle" fontSize={10} fontWeight="700" fill={RE.dark}>Coronavirus</text>
        </FadeIn>
      )}

      {/* Zoom: bacteriophage detail + injection (cs 2+) */}
      {showZoom && (
        <FadeIn delay={0.1}>
          <polygon points="230,40 290,10 350,40 350,110 290,140 230,110"
            fill={BL.fill} stroke={BL.stroke} strokeWidth={3} />
          <text x={290} y={70} textAnchor="middle" dominantBaseline="middle" fontSize={10} fontWeight="700" fill={BL.dark}>Capsid</text>
          <text x={290} y={88} textAnchor="middle" dominantBaseline="middle" fontSize={9} fill={MUT}>Protein coat</text>
          <line x1={290} y1={140} x2={290} y2={220} stroke={ZN.stroke} strokeWidth={4} />
          {[-40, -20, 0, 20, 40].map((dx, i) => (
            <line key={i} x1={290} y1={220} x2={290 + dx * 2.2} y2={260} stroke={ZN.stroke} strokeWidth={2} />
          ))}
          {/* Host membrane */}
          <rect x={170} y={270} width={240} height={24} rx={8} fill={EM.fill} stroke={EM.stroke} strokeWidth={2} />
          <text x={290} y={306} textAnchor="middle" fontSize={9} fill={EM.dark}>Host cell membrane</text>
        </FadeIn>
      )}

      {showInjection && (
        <FadeIn delay={0.15}>
          <DrawPath d="M 290 220 L 290 270" color={AM.stroke} width={2.5} delay={0.1} dash="5 3" />
          <Pill cx={420} cy={200} label="DNA Injection" pal={AM} delay={0.3} />
        </FadeIn>
      )}

      {/* Prion (corner, always) */}
      <FadeIn delay={0.4}>
        <DrawPath d="M 510 330 Q 530 305 520 285 Q 545 270 540 295 Q 560 275 550 305 Q 565 330 545 345 Q 525 355 510 330 Z" color={RO.stroke} width={2} delay={0.5} />
        <text x={535} y={375} textAnchor="middle" fontSize={8.5} fill={RO.dark}>Misfolded prion</text>
      </FadeIn>
    </>
  );
}

// ── binomial_nomenclature ─────────────────────────────────────────────────────
function renderBinomialNomenclature(_step, _data, _p, cs) {
  const capitalize = cs >= 1;
  const italic     = cs >= 2;
  const underline  = cs >= 3;

  return (
    <>
      <motion.text
        x={300} y={160}
        textAnchor="middle" dominantBaseline="middle"
        fontSize={34} fontWeight="700"
        fill={INK}
        fontStyle={italic ? 'italic' : 'normal'}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {capitalize ? 'Homo' : 'homo'}
        {' '}
        {cs === 0 ? 'sapiens' : 'sapiens'}
      </motion.text>

      {/* Underline */}
      {underline && (
        <motion.line x1={158} y1={178} x2={442} y2={178} stroke={EM.stroke} strokeWidth={2.5}
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }} />
      )}

      {/* Step labels */}
      {cs >= 1 && <Pill cx={246} cy={222} label="Genus → Capitalised" pal={EM} delay={0.2} />}
      {cs >= 2 && <Pill cx={300} cy={260} label="Both words → Italicised" pal={BL} delay={0.2} />}
      {cs >= 3 && (
        <FadeIn delay={0.3}>
          <rect x={100} y={290} width={400} height={56} rx={12} fill={AM.fill} stroke={AM.stroke} strokeWidth={1.5} />
          <text x={300} y={312} textAnchor="middle" fontSize={11} fontWeight="700" fill={AM.dark}>Binomial Nomenclature</text>
          <text x={300} y={332} textAnchor="middle" fontSize={10} fill={MUT}>Carolus Linnaeus · 1758</text>
        </FadeIn>
      )}

      <text x={300} y={80} textAnchor="middle" fontSize={14} fontWeight="600" fill={MUT}>
        {cs === 0 ? '"homo sapiens" (plain)' : cs === 1 ? 'Homo sapiens → Genus capitalised' : cs === 2 ? 'Homo sapiens → Italicised' : 'Scientific name — complete'}
      </text>
    </>
  );
}

// =============================================================================
// CHAPTER 3 — THE CELL (8 types)
// =============================================================================

// ── cell_theory_history ───────────────────────────────────────────────────────
function renderCellTheoryHistory(_step, _data, _p, cs) {
  return (
    <>
      {/* Microscope viewport circle */}
      <circle cx={300} cy={190} r={160} fill="#fafaf9" stroke={ZN.stroke} strokeWidth={3} />
      <circle cx={300} cy={190} r={160} fill="none" stroke={ZN.dark} strokeWidth={6} opacity={0.15} />

      {/* Step 0: Hooke's cork cells (box grid) */}
      {cs === 0 && (
        <FadeIn delay={0.1}>
          {[0, 1, 2].map(row => [0, 1, 2, 3].map(col => (
            <rect key={`${row}-${col}`}
              x={200 + col * 42} y={115 + row * 42} width={38} height={38}
              fill={AM.fill} stroke={AM.stroke} strokeWidth={2} rx={2} />
          )))}
          <text x={300} y={360} textAnchor="middle" fontSize={10} fill={MUT}>Robert Hooke · 1665 · Cork cross-section</text>
        </FadeIn>
      )}

      {/* Step 1: Brown's cell with glowing nucleus */}
      {cs === 1 && (
        <FadeIn delay={0.1}>
          <ellipse cx={300} cy={190} rx={95} ry={78} fill={EM.fill} stroke={EM.stroke} strokeWidth={2.5} />
          <motion.ellipse cx={300} cy={190} rx={32} ry={26} fill={AM.fill} stroke={AM.stroke} strokeWidth={2}
            animate={{ filter: ['drop-shadow(0 0 2px #f59e0b)', 'drop-shadow(0 0 10px #f59e0b)', 'drop-shadow(0 0 2px #f59e0b)'] }}
            transition={{ duration: 2, repeat: Infinity }} />
          <text x={300} y={360} textAnchor="middle" fontSize={10} fill={MUT}>Robert Brown · 1831 · Nucleus discovered</text>
        </FadeIn>
      )}

      {/* Step 2+: Cell theory text */}
      {cs >= 2 && (
        <FadeIn delay={0.15}>
          {[
            '1. All living things are made of cells.',
            '2. Cell is the basic unit of life.',
            '3. Cells arise from pre-existing cells.',
          ].map((t, i) => (
            <motion.text key={i} x={300} y={155 + i * 38} textAnchor="middle"
              fontSize={11} fontWeight="700" fill={INK}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.18, ease: EASE }}>
              {t}
            </motion.text>
          ))}
          <text x={300} y={360} textAnchor="middle" fontSize={10} fill={MUT}>Schleiden · Schwann · Virchow (1838–1855)</text>
        </FadeIn>
      )}
    </>
  );
}

// ── cell_wall_layers ──────────────────────────────────────────────────────────
function renderCellWallLayers(_step, _data, _p, cs) {
  // Horizontal cross-section, layers deposit left→right (outside to inside)
  const layers = [
    { label: 'Middle Lamella',      fill: '#fef3c7', stroke: '#f59e0b', x: 50,  w: 500, h: 60 },
    { label: 'Primary Cell Wall',   fill: '#d1fae5', stroke: '#10b981', x: 80,  w: 440, h: 60 },
    { label: 'Secondary Cell Wall', fill: '#a7f3d0', stroke: '#047857', x: 120, w: 360, h: 60 },
  ];

  return (
    <>
      {/* "Inside cell" label */}
      <text x={300} y={30} textAnchor="middle" fontSize={11} fontWeight="700" fill={MUT}>← Outside · Cell Wall Cross-section · Inside →</text>

      {layers.map((l, i) => {
        if (i >= cs) return null;
        const y = 60 + i * 80;
        return (
          <motion.g key={i} initial={{ opacity: 0, scaleX: 0 }} animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.65, delay: i * 0.2, ease: EASE }}
            style={{ transformOrigin: '300px 0px', transformBox: 'fill-box' }}>
            <rect x={l.x} y={y} width={l.w} height={l.h} rx={8} fill={l.fill} stroke={l.stroke} strokeWidth={2.5} />
            {/* cellulose mesh overlay for primary */}
            {i === 1 && [0, 1, 2].map(j => (
              <line key={j} x1={l.x + 40 + j * 140} y1={y} x2={l.x + 40 + j * 140} y2={y + l.h}
                stroke={l.stroke} strokeWidth={1} strokeDasharray="4 4" opacity={0.5} />
            ))}
            <text x={300} y={y + l.h / 2 + 1} textAnchor="middle" dominantBaseline="middle"
              fontSize={11} fontWeight="700" fill={l.stroke === '#f59e0b' ? '#b45309' : '#064e3b'}>{l.label}</text>
          </motion.g>
        );
      })}

      {cs >= 3 && (
        <FadeIn delay={0.3}>
          <rect x={50} y={300} width={500} height={38} rx={8} fill={EM.fill} stroke={EM.stroke} strokeWidth={2} />
          <text x={300} y={319} textAnchor="middle" dominantBaseline="middle" fontSize={10} fill={EM.dark}>
            ← Pectin (flexible) · Cellulose fibres · Lignin (rigid) →
          </text>
        </FadeIn>
      )}
    </>
  );
}

// ── fluid_mosaic_model ────────────────────────────────────────────────────────
function renderFluidMosaicModel(_step, _data, _p, cs) {
  const heads = [60, 110, 160, 210, 260, 310, 360, 410, 460, 510];
  const showBilayer  = cs >= 1;
  const showProteins = cs >= 2;
  const showGlucose  = cs >= 4;

  return (
    <>
      {/* Background membrane band */}
      <rect x={40} y={150} width={520} height={100} rx={10} fill="#f0fdf4" stroke={EM.stroke} strokeWidth={1.5} opacity={0.4} />

      {/* Phospholipid bilayer — upper row (heads up, tails down) */}
      {showBilayer && heads.map((hx, i) => (
        <motion.g key={`u-${i}`} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: i * 0.04, ease: EASE }}>
          <circle cx={hx} cy={165} r={10} fill={BL.stroke} opacity={0.85} />
          <line x1={hx} y1={175} x2={hx - 5} y2={198} stroke={AM.stroke} strokeWidth={2.5} strokeLinecap="round" />
          <line x1={hx} y1={175} x2={hx + 5} y2={198} stroke={AM.stroke} strokeWidth={2.5} strokeLinecap="round" />
        </motion.g>
      ))}

      {/* Lower row (heads down, tails up) */}
      {showBilayer && heads.map((hx, i) => (
        <motion.g key={`d-${i}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 + i * 0.04, ease: EASE }}>
          <line x1={hx} y1={202} x2={hx - 5} y2={225} stroke={AM.stroke} strokeWidth={2.5} strokeLinecap="round" />
          <line x1={hx} y1={202} x2={hx + 5} y2={225} stroke={AM.stroke} strokeWidth={2.5} strokeLinecap="round" />
          <circle cx={hx} cy={235} r={10} fill={BL.stroke} opacity={0.85} />
        </motion.g>
      ))}

      {/* Labels */}
      {showBilayer && (
        <FadeIn delay={0.6}>
          <Pill cx={90} cy={120} label="Hydrophilic head" pal={BL} delay={0.6} />
          <Pill cx={90} cy={285} label="Hydrophobic tail" pal={AM} delay={0.7} />
        </FadeIn>
      )}

      {/* Channel protein */}
      {showProteins && (
        <motion.g initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.2, ease: EASE }}>
          <rect x={182} y={155} width={36} height={90} rx={8} fill={EM.fill} stroke={EM.stroke} strokeWidth={2.5} />
          <rect x={192} y={175} width={16} height={50} rx={4} fill="#fff" stroke={EM.stroke} strokeWidth={1} />
          <text x={200} y={142} textAnchor="middle" fontSize={9} fontWeight="700" fill={EM.dark}>Channel</text>
        </motion.g>
      )}

      {/* Carrier protein */}
      {showProteins && (
        <motion.g initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.35, ease: EASE }}>
          <rect x={352} y={158} width={40} height={84} rx={10} fill={PU.fill} stroke={PU.stroke} strokeWidth={2.5} />
          <text x={372} y={142} textAnchor="middle" fontSize={9} fontWeight="700" fill={PU.dark}>Carrier</text>
        </motion.g>
      )}

      {/* Lateral drift (cs 3+) */}
      {cs >= 3 && (
        <motion.g animate={{ x: [0, 18, 0, -18, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
          <rect x={470} y={158} width={38} height={84} rx={10} fill={TE.fill} stroke={TE.stroke} strokeWidth={2} opacity={0.7} />
        </motion.g>
      )}

      {/* Glucose passing through channel (cs 4) */}
      {showGlucose && (
        <motion.g initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}>
          <motion.circle cx={200} cy={145} r={9} fill={AM.fill} stroke={AM.stroke} strokeWidth={2}
            animate={{ cy: [130, 200] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }} />
          <text x={220} y={130} fontSize={9} fill={AM.dark} fontWeight="700">Glucose →</text>
        </motion.g>
      )}

      {/* Step 0 label */}
      {!showBilayer && (
        <text x={300} y={200} textAnchor="middle" fontSize={13} fill={MUT}>Phospholipids assembling…</text>
      )}
    </>
  );
}

// ── nucleus_structure ─────────────────────────────────────────────────────────
function renderNucleusStructure(_step, _data, _p, cs) {
  const zoomIn = cs >= 1;
  return (
    <>
      {/* Step 0: whole cell with pulsing nucleus region */}
      {!zoomIn && (
        <FadeIn delay={0.1}>
          <ellipse cx={300} cy={200} rx={200} ry={155} fill={EM.fill} stroke={EM.stroke} strokeWidth={2.5} />
          <motion.ellipse cx={300} cy={200} rx={55} ry={45} fill={AM.fill} stroke={AM.stroke} strokeWidth={2}
            animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.4, repeat: Infinity }}
            style={{ transformOrigin: '300px 200px', transformBox: 'fill-box' }} />
          <text x={300} y={390} textAnchor="middle" fontSize={10} fill={MUT}>Nucleus — click to zoom</text>
        </FadeIn>
      )}

      {/* Steps 1+: zoomed nucleus */}
      {zoomIn && (
        <FadeIn delay={0.1}>
          {/* Outer nuclear envelope */}
          <motion.ellipse cx={300} cy={195} rx={200} ry={158}
            fill={AM.fill} stroke={AM.stroke} strokeWidth={cs >= 2 ? 3 : 2}
            initial={{ rx: 55, ry: 45 }} animate={{ rx: 200, ry: 158 }}
            transition={{ duration: 0.7, ease: EASE }} />

          {/* Inner envelope (cs 1+) */}
          {cs >= 1 && (
            <ellipse cx={300} cy={195} rx={185} ry={145} fill={AM.fill} stroke={AM.stroke} strokeWidth={2} strokeDasharray="0" opacity={0.6} />
          )}

          {/* Nuclear pores (cs 2+) */}
          {cs >= 2 && (
            <>
              {[-120, -60, 0, 60, 120].map((dx, i) => (
                <motion.ellipse key={i} cx={300 + dx} cy={37} rx={8} ry={5}
                  fill={GR.fill} stroke={GR.stroke} strokeWidth={1.5}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.1, duration: 0.4 }} />
              ))}
              <Pill cx={510} cy={50} label="Nuclear pores" pal={GR} delay={0.3} />
            </>
          )}

          {/* Nucleolus (cs 3+) */}
          {cs >= 3 && (
            <motion.ellipse cx={300} cy={195} rx={50} ry={40}
              fill={RE.fill} stroke={RE.stroke} strokeWidth={2}
              initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: EASE }}
              style={{ transformOrigin: '300px 195px', transformBox: 'fill-box' }}>
              <title>Nucleolus</title>
            </motion.ellipse>
          )}
          {cs >= 3 && <Pill cx={460} cy={200} label="Nucleolus" pal={RE} delay={0.3} />}

          {/* Chromosomes (cs 4+) */}
          {cs >= 4 && (
            <>
              {[[-40, 175], [40, 215]].map(([dx, dy], i) => (
                <motion.g key={i} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.55, delay: i * 0.2, ease: EASE }}
                  style={{ transformOrigin: `${300 + dx}px ${dy}px`, transformBox: 'fill-box' }}>
                  <ellipse cx={300 + dx} cy={dy} rx={16} ry={9} fill={PU.fill} stroke={PU.stroke} strokeWidth={2} />
                  <ellipse cx={300 + dx + 22} cy={dy} rx={16} ry={9} fill={PU.fill} stroke={PU.stroke} strokeWidth={2} />
                  <circle cx={300 + dx + 11} cy={dy} r={5} fill={PU.stroke} />
                </motion.g>
              ))}
              <Pill cx={90} cy={350} label="Chromosomes" pal={PU} delay={0.4} />
            </>
          )}
        </FadeIn>
      )}
    </>
  );
}

// ── cytoplasm_organelles ──────────────────────────────────────────────────────
function renderCytoplasmOrganelles(_step, _data, _p, cs) {
  return (
    <>
      {/* Rough ER ribbon */}
      <FadeIn delay={0.05}>
        <DrawPath d="M 80 140 Q 200 110 320 140 Q 440 170 520 140" color={EM.stroke} width={3} delay={0} />
        <DrawPath d="M 80 165 Q 200 135 320 165 Q 440 195 520 165" color={EM.stroke} width={3} delay={0.1} />
        <text x={300} y={195} textAnchor="middle" fontSize={9} fill={EM.dark} fontWeight="700">Rough ER</text>
      </FadeIn>

      {/* Ribosomes on ER */}
      {cs >= 0 && [120, 180, 240, 300, 360, 420, 475].map((rx, i) => (
        <motion.g key={i} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: i * 0.06, ease: EASE }}>
          <circle cx={rx} cy={140} r={6} fill={PU.stroke} />
        </motion.g>
      ))}
      {cs >= 0 && <Pill cx={80} cy={115} label="Ribosomes" pal={PU} delay={0.4} />}

      {/* Protein chain forming (cs 0) */}
      {cs === 0 && (
        <FadeIn delay={0.5}>
          {[0, 1, 2, 3].map(j => (
            <motion.circle key={j} cx={230 + j * 18} cy={240} r={7} fill={TE.fill} stroke={TE.stroke} strokeWidth={1.5}
              initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.5 + j * 0.15 }} />
          ))}
          <text x={255} y={265} textAnchor="middle" fontSize={9} fill={TE.dark}>Protein synthesis</text>
        </FadeIn>
      )}

      {/* Vesicle budding from ER (cs 1+) */}
      {cs >= 1 && (
        <motion.g animate={{ x: cs >= 2 ? 180 : 0 }} transition={{ duration: DUR, ease: EASE }}>
          <FadeIn delay={0.1}>
            <circle cx={400} cy={225} r={20} fill={BL.fill} stroke={BL.stroke} strokeWidth={2} />
            <text x={400} y={256} textAnchor="middle" fontSize={8.5} fill={BL.dark}>Vesicle</text>
          </FadeIn>
        </motion.g>
      )}

      {/* Golgi apparatus (cs 2+) */}
      {cs >= 2 && (
        <FadeIn delay={0.2}>
          {[0, 1, 2, 3].map(j => (
            <motion.path key={j}
              d={`M ${128} ${290 + j * 14} Q ${300} ${268 + j * 14} ${472} ${290 + j * 14}`}
              fill={TE.fill} stroke={TE.stroke} strokeWidth={j === 0 || j === 3 ? 2 : 1.5}
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: j * 0.1 }} />
          ))}
          <text x={300} y={355} textAnchor="middle" fontSize={9.5} fill={TE.dark} fontWeight="700">Golgi Apparatus</text>
        </FadeIn>
      )}

      {/* Lysosome (cs 3+) */}
      {cs >= 3 && (
        <motion.g initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3, ease: EASE }}
          style={{ transformOrigin: '490px 310px', transformBox: 'fill-box' }}>
          <circle cx={490} cy={310} r={28} fill={RE.fill} stroke={RE.stroke} strokeWidth={2} />
          <circle cx={490} cy={310} r={11} fill={ZN.fill} stroke={ZN.stroke} strokeWidth={1.5} />
          <text x={490} y={348} textAnchor="middle" fontSize={9} fill={RE.dark} fontWeight="700">Lysosome</text>
        </motion.g>
      )}
    </>
  );
}

// ── mitochondria_chloroplasts ─────────────────────────────────────────────────
function renderMitochondriaChloroplasts(_step, _data, _p, cs) {
  return (
    <>
      {/* Left: Mitochondrion */}
      <FadeIn delay={0.1}>
        <ellipse cx={155} cy={175} rx={105} ry={68} fill={RE.fill} stroke={RE.stroke} strokeWidth={2.5} />
        {/* Cristae folds */}
        {cs >= 1 && [0, 1, 2, 3].map(j => (
          <DrawPath key={j}
            d={`M ${78 + j * 26} 143 Q ${84 + j * 26} 175 ${78 + j * 26} 207`}
            color={RE.stroke} width={2} delay={j * 0.08} />
        ))}
        <text x={155} y={48} textAnchor="middle" fontSize={12} fontWeight="700" fill={RE.dark}>Mitochondrion</text>
        {/* ATP glow dots */}
        {cs >= 2 && [0, 1, 2].map(j => (
          <motion.g key={j} animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, delay: j * 0.5, repeat: Infinity }}>
            <circle cx={120 + j * 36} cy={205} r={10} fill={AM.fill} stroke={AM.stroke} strokeWidth={1.5} />
            <text x={120 + j * 36} y={206} textAnchor="middle" dominantBaseline="middle" fontSize={7.5} fontWeight="700" fill={AM.dark}>ATP</text>
          </motion.g>
        ))}
        {cs >= 3 && <Pill cx={155} cy={268} label="Cellular Respiration" pal={RE} delay={0.2} />}
      </FadeIn>

      {/* Divider */}
      <line x1={300} y1={30} x2={300} y2={370} stroke={ZN.stroke} strokeWidth={1.5} strokeDasharray="6 4" />

      {/* Right: Chloroplast */}
      <FadeIn delay={0.2}>
        <ellipse cx={445} cy={175} rx={105} ry={68} fill={EM.fill} stroke={EM.stroke} strokeWidth={2.5} />
        {/* Thylakoid stacks (grana) */}
        {cs >= 1 && [0, 1, 2].map(gj => (
          <motion.g key={gj} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: gj * 0.12 }}>
            {[0, 1, 2, 3].map(tj => (
              <rect key={tj} x={370 + gj * 36} y={146 + tj * 12} width={28} height={9} rx={4}
                fill={EM.stroke} opacity={0.85} />
            ))}
          </motion.g>
        ))}
        <text x={445} y={48} textAnchor="middle" fontSize={12} fontWeight="700" fill={EM.dark}>Chloroplast</text>
        {/* Sunlight rays */}
        {cs >= 2 && [0, 1, 2, 3, 4].map(j => (
          <motion.line key={j}
            x1={445 + (j - 2) * 28} y1={20} x2={445 + (j - 2) * 14} y2={108}
            stroke={AM.stroke} strokeWidth={2} strokeLinecap="round"
            animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.8, delay: j * 0.2, repeat: Infinity }} />
        ))}
        {cs >= 3 && <Pill cx={445} cy={268} label="Photosynthesis" pal={EM} delay={0.2} />}
      </FadeIn>
    </>
  );
}

// ── plant_vs_animal_cell ──────────────────────────────────────────────────────
function renderPlantVsAnimalCell(_step, _data, _p, cs) {
  const plantMode  = cs === 1;
  const animalMode = cs >= 2;
  const label      = cs === 0 ? 'Base Cell' : cs === 1 ? 'Plant Cell' : 'Animal Cell';
  const pal        = cs === 1 ? EM : cs >= 2 ? BL : ZN;

  return (
    <>
      {/* Mode label */}
      <motion.text x={300} y={34} textAnchor="middle" fontSize={16} fontWeight="700" fill={pal.dark ?? pal.stroke}
        key={label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        {label}
      </motion.text>

      {/* Plant cell wall (rigid rectangle) */}
      {plantMode && (
        <motion.rect x={98} y={62} width={404} height={304} rx={8} fill="none" stroke={EM.dark} strokeWidth={5}
          initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.65, ease: EASE }} />
      )}

      {/* Cell membrane */}
      <motion.ellipse cx={300} cy={214} rx={175} ry={138}
        fill={pal.fill} stroke={pal.stroke} strokeWidth={2.5}
        animate={{ rx: plantMode ? 170 : 175, ry: plantMode ? 130 : 138 }}
        transition={{ duration: DUR }} />

      {/* Nucleus (always) */}
      <ellipse cx={300} cy={214} rx={42} ry={34} fill={AM.fill} stroke={AM.stroke} strokeWidth={2} />

      {/* Central vacuole (plant) */}
      {plantMode && (
        <motion.ellipse cx={290} cy={220} rx={80} ry={72}
          fill={BL.fill} stroke={BL.stroke} strokeWidth={2} opacity={0.7}
          initial={{ rx: 0, ry: 0 }} animate={{ rx: 80, ry: 72 }}
          transition={{ duration: DUR, ease: EASE }}>
          <title>Central Vacuole</title>
        </motion.ellipse>
      )}
      {plantMode && <Pill cx={180} cy={315} label="Central Vacuole" pal={BL} delay={0.4} />}

      {/* Chloroplasts (plant) */}
      {plantMode && [-60, 0, 60].map((dx, i) => (
        <motion.ellipse key={i} cx={300 + dx} cy={130} rx={18} ry={10}
          fill={EM.stroke} stroke={EM.dark} strokeWidth={1.5}
          initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.3 + i * 0.1, ease: EASE }}
          style={{ transformOrigin: `${300 + dx}px 130px`, transformBox: 'fill-box' }} />
      ))}
      {plantMode && <Pill cx={440} cy={115} label="Chloroplasts" pal={EM} delay={0.5} />}

      {/* Centrioles (animal) */}
      {animalMode && (
        <FadeIn delay={0.2}>
          <rect x={248} y={248} width={22} height={10} rx={3} fill={PU.fill} stroke={PU.stroke} strokeWidth={2} />
          <rect x={258} y={256} width={22} height={10} rx={3} fill={PU.fill} stroke={PU.stroke} strokeWidth={2} transform="rotate(90 269 261)" />
          <Pill cx={420} cy={265} label="Centrioles" pal={PU} delay={0.3} />
        </FadeIn>
      )}

      {/* Small vacuoles (animal) */}
      {animalMode && [[-70, 160], [80, 280], [-90, 270]].map(([dx, dy], i) => (
        <motion.circle key={i} cx={300 + dx} cy={dy} r={12}
          fill={BL.fill} stroke={BL.stroke} strokeWidth={1.5}
          initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, delay: 0.25 + i * 0.1, ease: EASE }}
          style={{ transformOrigin: `${300 + dx}px ${dy}px`, transformBox: 'fill-box' }} />
      ))}
    </>
  );
}

// ── stem_cells_differentiation ────────────────────────────────────────────────
function renderStemCellsDifferentiation(_step, _data, _p, cs) {
  const showBranches = cs >= 1;
  const showNeuron   = cs >= 2;
  const showRBC      = cs >= 3;
  const showMuscle   = cs >= 4;

  return (
    <>
      {/* Central stem cell */}
      <motion.g animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '300px 105px', transformBox: 'fill-box' }}>
        <circle cx={300} cy={105} r={38} fill={EM.fill} stroke={EM.stroke} strokeWidth={3} />
        <circle cx={300} cy={105} r={14} fill={AM.fill} stroke={AM.stroke} strokeWidth={2} />
        <text x={300} y={152} textAnchor="middle" fontSize={10} fontWeight="700" fill={EM.dark}>Stem Cell</text>
      </motion.g>

      {/* Branch lines */}
      {showBranches && (
        <>
          <DrawPath d="M 270 138 L 150 245" color={EM.stroke} width={2.5} delay={0.1} />
          <DrawPath d="M 330 138 L 450 245" color={EM.stroke} width={2.5} delay={0.15} />
          <DrawPath d="M 300 143 L 300 260" color={EM.stroke} width={2.5} delay={0.2} />
        </>
      )}

      {/* LEFT: Neuron */}
      {showNeuron && (
        <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: EASE }}
          style={{ transformOrigin: '150px 290px', transformBox: 'fill-box' }}>
          <circle cx={150} cy={285} r={24} fill={BL.fill} stroke={BL.stroke} strokeWidth={2} />
          <line x1={174} y1={285} x2={240} y2={285} stroke={BL.stroke} strokeWidth={2.5} strokeLinecap="round" />
          {[-12, 0, 12].map((dy, i) => (
            <line key={i} x1={150} y1={261} x2={150 + (i - 1) * 20} y2={230} stroke={BL.stroke} strokeWidth={1.5} strokeLinecap="round" />
          ))}
          <text x={150} y={328} textAnchor="middle" fontSize={9.5} fontWeight="700" fill={BL.dark}>Nerve Cell</text>
          <text x={150} y={342} textAnchor="middle" fontSize={8} fill={MUT}>(Neuron)</text>
        </motion.g>
      )}

      {/* CENTER: Red Blood Cell */}
      {showRBC && (
        <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: EASE }}
          style={{ transformOrigin: '300px 295px', transformBox: 'fill-box' }}>
          <ellipse cx={300} cy={295} rx={32} ry={22} fill={RE.fill} stroke={RE.stroke} strokeWidth={2} />
          <ellipse cx={300} cy={295} rx={14} ry={8} fill={RE.stroke} opacity={0.3} />
          <text x={300} y={336} textAnchor="middle" fontSize={9.5} fontWeight="700" fill={RE.dark}>Erythrocyte</text>
          <text x={300} y={350} textAnchor="middle" fontSize={8} fill={MUT}>(RBC)</text>
        </motion.g>
      )}

      {/* RIGHT: Muscle Cell */}
      {showMuscle && (
        <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: EASE }}
          style={{ transformOrigin: '450px 290px', transformBox: 'fill-box' }}>
          <rect x={388} y={270} width={124} height={40} rx={6} fill={AM.fill} stroke={AM.stroke} strokeWidth={2} />
          {[0, 1, 2, 3, 4].map(j => (
            <line key={j} x1={388} y1={276 + j * 8} x2={512} y2={276 + j * 8}
              stroke={AM.stroke} strokeWidth={1} opacity={0.5} />
          ))}
          <text x={450} y={330} textAnchor="middle" fontSize={9.5} fontWeight="700" fill={AM.dark}>Muscle Cell</text>
          <text x={450} y={344} textAnchor="middle" fontSize={8} fill={MUT}>(Striated)</text>
        </motion.g>
      )}
    </>
  );
}

// =============================================================================
// Dispatch
// =============================================================================
const RENDERERS = {
  // Chapter 1
  biology_branches:          renderBiologyBranches,
  relation_other_sciences:   renderRelationOtherSciences,
  careers_biology:           renderCareersBiology,
  quranic_instructions:      renderQuranicInstructions,
  science_collaboration:     renderScienceCollaboration,
  biological_method_steps:   renderBiologicalMethodSteps,
  malaria_experiment:        renderMalariaExperiment,
  // Chapter 2
  biodiversity_importance:   renderBiodiversityImportance,
  aims_classification:       renderAimsClassification,
  taxonomic_hierarchy:       renderTaxonomicHierarchy,
  history_classification:    renderHistoryClassification,
  five_kingdoms:             renderFiveKingdoms,
  domains_of_life:           renderDomainsOfLife,
  viruses_prions:            renderVirusesPrions,
  binomial_nomenclature:     renderBinomialNomenclature,
  // Chapter 3
  cell_theory_history:       renderCellTheoryHistory,
  cell_wall_layers:          renderCellWallLayers,
  fluid_mosaic_model:        renderFluidMosaicModel,
  nucleus_structure:         renderNucleusStructure,
  cytoplasm_organelles:      renderCytoplasmOrganelles,
  mitochondria_chloroplasts: renderMitochondriaChloroplasts,
  plant_vs_animal_cell:      renderPlantVsAnimalCell,
  stem_cells_differentiation:renderStemCellsDifferentiation,
};

export const BIOLOGY_TYPE_SET = new Set(Object.keys(RENDERERS));

// =============================================================================
// Component
// =============================================================================
export function BiologyTemplate({ data, currentStep = 0, paramValues = {} }) {
  const type   = data?.type ?? '';
  const step   = data?.steps?.[currentStep];
  const render = RENDERERS[type];

  return (
    <div className="absolute inset-0 flex flex-col">
      {/* Optional equation / title header */}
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
          style={{ fontFamily: 'Space Grotesk, sans-serif', background: '#fafaf9' }}
        >
          <defs>
            <filter id="bio-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity="0.10" />
            </filter>
          </defs>
          {render
            ? render(step, data, paramValues, currentStep)
            : (
              <text x="300" y="200" textAnchor="middle" fontSize={13} fill="#94a3b8">
                No renderer for type: {type}
              </text>
            )}
        </svg>
      </div>

      {/* Step label strip */}
      {step?.label && (
        <div className="border-t border-border/40 bg-surface/80 px-6 py-3 text-center backdrop-blur-sm">
          <p className="font-display text-sm font-semibold tracking-tight text-ink">{step.label}</p>
          {step.text && <p className="mt-0.5 text-xs text-ink-muted">{step.text}</p>}
        </div>
      )}
    </div>
  );
}

export default BiologyTemplate;
