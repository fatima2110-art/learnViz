import { motion } from 'framer-motion';

// =============================================================================
// PhysicsTemplate
// -----------------------------------------------------------------------------
// Single SVG canvas (viewBox 0 0 600 400) dispatched to a per-type renderer.
// Mirrors ChemistryTemplate's contract — same props, same step strip, same
// equation header. Physics palette and helpers are in this file; nothing leaks
// into chemistry.
// =============================================================================

const EASE = [0.22, 1, 0.36, 1];
const DUR = 0.75;

const PHYS_COLORS = {
  velocity: { fill: '#BFDBFE', stroke: '#3B82F6' },
  force:    { fill: '#FCA5A5', stroke: '#EF4444' },
  energy:   { fill: '#FDE68A', stroke: '#F59E0B' },
  mass:     { fill: '#D1D5DB', stroke: '#6B7280' },
  heat:     { fill: '#FED7AA', stroke: '#F97316' },
  magnetic: { fill: '#DDD6FE', stroke: '#8B5CF6' },
  positive: { fill: '#FCA5A5', stroke: '#EF4444' },
  negative: { fill: '#BFDBFE', stroke: '#3B82F6' },
  neutral:  { fill: '#F3F4F6', stroke: '#9CA3AF' },
  ground:   '#92400E',
  sky:      '#BFDBFE',
};

// ── helpers ───────────────────────────────────────────────────────────────────

function getParam(paramValues, id, fallback) {
  const v = paramValues?.[id];
  return v === undefined || v === null || Number.isNaN(v) ? fallback : Number(v);
}

function Vec({ x1, y1, x2, y2, color = '#3B82F6', width = 2.5, label, labelColor, dash, headSize = 8 }) {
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
      <polygon points={`${x2},${y2} ${hx + nx},${hy + ny} ${hx - nx},${hy - ny}`} fill={color} />
      {label && (
        <text x={(x1 + x2) / 2 + nx * 1.5} y={(y1 + y2) / 2 + ny * 1.5 - 5} textAnchor="middle" fontSize={12} fontWeight="700" fill={labelColor ?? color}>
          {label}
        </text>
      )}
    </g>
  );
}

function Ground({ y = 340, x1 = 0, x2 = 600, hatch = true }) {
  const lines = [];
  if (hatch) {
    for (let x = x1; x <= x2; x += 22) {
      lines.push(<line key={x} x1={x} y1={y} x2={x - 10} y2={y + 12} stroke="#D1D5DB" strokeWidth={1.2} />);
    }
  }
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke="#6B7280" strokeWidth={2} />
      {lines}
    </g>
  );
}

function Grid({ x = 60, y = 60, w = 480, h = 280, step = 40, color = '#E5E7EB' }) {
  const vs = [];
  const hs = [];
  for (let gx = x; gx <= x + w; gx += step) vs.push(<line key={`v${gx}`} x1={gx} y1={y} x2={gx} y2={y + h} stroke={color} strokeWidth={1} />);
  for (let gy = y; gy <= y + h; gy += step) hs.push(<line key={`h${gy}`} x1={x} y1={gy} x2={x + w} y2={gy} stroke={color} strokeWidth={1} />);
  return <g>{vs}{hs}</g>;
}

function Axes({ ox = 80, oy = 320, w = 460, h = 240, xLabel = 'x', yLabel = 'y' }) {
  return (
    <g>
      <line x1={ox} y1={oy} x2={ox + w} y2={oy} stroke="#475569" strokeWidth={1.5} />
      <line x1={ox} y1={oy} x2={ox} y2={oy - h} stroke="#475569" strokeWidth={1.5} />
      <polygon points={`${ox + w},${oy} ${ox + w - 8},${oy - 4} ${ox + w - 8},${oy + 4}`} fill="#475569" />
      <polygon points={`${ox},${oy - h} ${ox - 4},${oy - h + 8} ${ox + 4},${oy - h + 8}`} fill="#475569" />
      <text x={ox + w + 10} y={oy + 4} fontSize={11} fontWeight="700" fill="#475569">{xLabel}</text>
      <text x={ox - 6} y={oy - h - 6} fontSize={11} fontWeight="700" fill="#475569" textAnchor="end">{yLabel}</text>
    </g>
  );
}

function SpringPath({ x1, y1, x2, y2, coils = 8, amplitude = 8 }) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  let d = `M ${x1} ${y1}`;
  const segs = coils * 2;
  for (let i = 1; i <= segs; i++) {
    const t = i / (segs + 1);
    const cx = x1 + ux * len * t;
    const cy = y1 + uy * len * t;
    const sign = i % 2 === 0 ? 1 : -1;
    d += ` L ${cx + nx * amplitude * sign} ${cy + ny * amplitude * sign}`;
  }
  d += ` L ${x2} ${y2}`;
  return <path d={d} stroke="#475569" strokeWidth={2} fill="none" strokeLinejoin="round" />;
}

function Bar({ x, y, w, h, fill, stroke = '#E5E7EB', label, value }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#F3F4F6" stroke={stroke} strokeWidth={1} rx={3} />
      <motion.rect
        x={x}
        animate={{ y: y + h - Math.max(0, h * (value ?? 0)), height: Math.max(0, h * (value ?? 0)) }}
        transition={{ duration: 0.4, ease: EASE }}
        width={w}
        fill={fill}
        rx={3}
      />
      {label && (
        <text x={x + w / 2} y={y + h + 14} textAnchor="middle" fontSize={10} fontWeight="700" fill="#374151">
          {label}
        </text>
      )}
    </g>
  );
}

function Card({ x, y, w, h, fill = '#F9FAFB', stroke = '#E5E7EB', highlight, highlightColor = '#3B82F6' }) {
  return (
    <rect x={x} y={y} width={w} height={h} rx={10} fill={fill} stroke={highlight ? highlightColor : stroke} strokeWidth={highlight ? 2.5 : 1.5} />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GENERIC RENDERERS (cover ~19 topics via JSON-driven data)
// ─────────────────────────────────────────────────────────────────────────────

function renderConceptGrid(step, _data, _params, currentStep) {
  const cards = step?.cards ?? [];
  const highlightIdx = step?.highlight_index ?? currentStep;
  // Auto-layout in 2 or 3 columns based on count
  const cols = cards.length <= 4 ? 2 : 3;
  const rows = Math.ceil(cards.length / cols);
  const cardW = cols === 2 ? 220 : 160;
  const cardH = rows === 1 ? 220 : 130;
  const gapX = 30;
  const gapY = 24;
  const gridW = cols * cardW + (cols - 1) * gapX;
  const startX = (600 - gridW) / 2;
  const startY = (380 - rows * cardH - (rows - 1) * gapY) / 2 + 20;
  return (
    <>
      {cards.map((c, i) => {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const x = startX + col * (cardW + gapX);
        const y = startY + row * (cardH + gapY);
        const isHighlight = i === highlightIdx;
        return (
          <motion.g key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.05, ease: EASE }}>
            <Card x={x} y={y} w={cardW} h={cardH} fill={isHighlight ? '#EFF6FF' : '#F9FAFB'} highlight={isHighlight} highlightColor="#3B82F6" />
            <text x={x + cardW / 2} y={y + 40} textAnchor="middle" fontSize={26}>{c.emoji ?? '✦'}</text>
            <text x={x + cardW / 2} y={y + 68} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">{c.title}</text>
            {c.caption && (
              <foreignObject x={x + 10} y={y + 78} width={cardW - 20} height={cardH - 88}>
                <div style={{ fontSize: '10px', color: '#475569', lineHeight: 1.4, textAlign: 'center' }}>{c.caption}</div>
              </foreignObject>
            )}
          </motion.g>
        );
      })}
    </>
  );
}

function renderConceptFlowchart(step, _data, _params, currentStep) {
  const nodes = step?.nodes ?? [];
  const edges = step?.edges ?? [];
  const highlightIdx = step?.highlight_index ?? currentStep;
  return (
    <>
      {edges.map((e, i) => {
        const a = nodes[e.from];
        const b = nodes[e.to];
        if (!a || !b) return null;
        const active = Math.max(e.from, e.to) <= highlightIdx;
        return <Vec key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} color={active ? '#8B5CF6' : '#CBD5E1'} dash={e.kind === 'dotted' ? '4 4' : undefined} />;
      })}
      {nodes.map((n, i) => {
        const active = i <= highlightIdx;
        return (
          <motion.g key={i} animate={{ opacity: active ? 1 : 0.4, scale: i === highlightIdx ? 1.05 : 1 }} transition={{ duration: 0.3, ease: EASE }} style={{ transformOrigin: `${n.x}px ${n.y}px`, transformBox: 'fill-box' }}>
            <rect x={n.x - (n.w ?? 70)} y={n.y - (n.h ?? 28)} width={(n.w ?? 70) * 2} height={(n.h ?? 28) * 2} rx={12} fill={active ? '#DDD6FE' : '#F1F5F9'} stroke={active ? '#8B5CF6' : '#CBD5E1'} strokeWidth={2} />
            <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize={n.label?.length > 14 ? 10 : 12} fontWeight="700" fill="#1E293B">{n.label}</text>
            {n.sub && <text x={n.x} y={n.y + 20} textAnchor="middle" fontSize={9} fill="#64748B">{n.sub}</text>}
          </motion.g>
        );
      })}
    </>
  );
}

function renderInfoDiagram(step, _data, _params, currentStep) {
  const parts = step?.parts ?? [];
  const highlightIdx = step?.highlight_index ?? currentStep;
  const centerShape = step?.shape ?? 'rect';
  return (
    <>
      {/* Central diagram shape */}
      {centerShape === 'rect' && (
        <rect x={220} y={100} width={160} height={220} rx={14} fill="#F1F5F9" stroke="#94A3B8" strokeWidth={2} />
      )}
      {centerShape === 'circle' && (
        <circle cx={300} cy={210} r={110} fill="#F1F5F9" stroke="#94A3B8" strokeWidth={2} />
      )}
      {centerShape === 'cylinder' && (
        <g>
          <ellipse cx={300} cy={110} rx={70} ry={18} fill="#F1F5F9" stroke="#94A3B8" strokeWidth={2} />
          <rect x={230} y={110} width={140} height={200} fill="#F1F5F9" stroke="#94A3B8" strokeWidth={2} />
          <ellipse cx={300} cy={310} rx={70} ry={18} fill="#E2E8F0" stroke="#94A3B8" strokeWidth={2} />
        </g>
      )}
      {parts.map((p, i) => {
        const active = i === highlightIdx;
        return (
          <g key={i}>
            <motion.circle cx={p.px} cy={p.py} r={6} animate={{ scale: active ? 1.4 : 1 }} transition={{ duration: 0.8, ease: EASE }} fill={active ? '#EF4444' : '#94A3B8'} style={{ transformOrigin: `${p.px}px ${p.py}px`, transformBox: 'fill-box' }} />
            <line x1={p.px} y1={p.py} x2={p.cx} y2={p.cy} stroke={active ? '#EF4444' : '#94A3B8'} strokeWidth={active ? 2 : 1} strokeDasharray="3 3" />
            <rect x={p.cx - 60} y={p.cy - 14} width={120} height={28} rx={6} fill={active ? '#FEE2E2' : '#F8FAFC'} stroke={active ? '#EF4444' : '#CBD5E1'} strokeWidth={1.5} />
            <text x={p.cx} y={p.cy + 4} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E293B">{p.label}</text>
          </g>
        );
      })}
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CH 1 — Physical Quantities & Measurements
// ─────────────────────────────────────────────────────────────────────────────

function renderLengthInstruments(_step, _data, paramValues, currentStep) {
  // Step 0 = vernier caliper, 1 = screw gauge, 2 = measuring tape, 3 = comparison table.
  const opening = getParam(paramValues, 'opening', 12); // mm, 0–50 for vernier
  const thimble = getParam(paramValues, 'thimble', 18); // turns thimble, 0–25 mm for screw gauge

  // Vernier: pixels per mm in main scale
  const VPX_PER_MM = 4;
  // Main scale spans 0–50 mm = 200 px starting at xStart=160
  const vMainX = 160;
  const vMainY = 200;
  const vMainW = 50 * VPX_PER_MM; // 200 px
  // Fixed jaw at x = vMainX, movable jaw slides right by `opening` mm
  const movableX = vMainX + opening * VPX_PER_MM;

  // Screw gauge: thimble rotation (visual only)
  const thimbleAngle = thimble * 14.4; // 360° per 25 mm

  return (
    <>
      {currentStep === 0 && (
        <>
          {/* Vernier caliper */}
          <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Vernier Caliper</text>

          {/* Main beam (slate) */}
          <rect x={vMainX} y={vMainY} width={vMainW} height={20} fill="#CBD5E1" stroke="#475569" strokeWidth={1.5} />
          {/* Main scale tick marks every 1 mm (1 cm labels) */}
          {Array.from({ length: 51 }).map((_, i) => {
            const tx = vMainX + i * VPX_PER_MM;
            const long = i % 10 === 0;
            return (
              <g key={i}>
                <line x1={tx} y1={vMainY} x2={tx} y2={vMainY + (long ? 9 : i % 5 === 0 ? 6 : 4)} stroke="#1E293B" strokeWidth={long ? 1.4 : 1} />
                {long && <text x={tx} y={vMainY - 4} textAnchor="middle" fontSize={9} fontWeight="700" fill="#1E293B">{i / 10}</text>}
              </g>
            );
          })}

          {/* Fixed (lower) outer jaw — L-shape on the left */}
          <path d={`M ${vMainX - 8} ${vMainY + 20} L ${vMainX - 8} ${vMainY + 70} L ${vMainX + 6} ${vMainY + 70} L ${vMainX + 6} ${vMainY + 20} Z`} fill="#94A3B8" stroke="#475569" strokeWidth={1.5} />
          {/* Fixed (upper) inner jaw */}
          <path d={`M ${vMainX - 8} ${vMainY} L ${vMainX - 8} ${vMainY - 36} L ${vMainX + 4} ${vMainY - 36} L ${vMainX + 4} ${vMainY} Z`} fill="#94A3B8" stroke="#475569" strokeWidth={1.5} />

          {/* Movable (lower) outer jaw — slides */}
          <motion.g animate={{ x: opening * VPX_PER_MM }} transition={{ duration: 0.4, ease: EASE }}>
            <path d={`M ${vMainX - 4} ${vMainY + 20} L ${vMainX - 4} ${vMainY + 70} L ${vMainX + 10} ${vMainY + 70} L ${vMainX + 10} ${vMainY + 20} Z`} fill="#3B82F6" stroke="#1E40AF" strokeWidth={1.5} />
            {/* Movable upper inner jaw */}
            <path d={`M ${vMainX - 4} ${vMainY} L ${vMainX - 4} ${vMainY - 36} L ${vMainX + 8} ${vMainY - 36} L ${vMainX + 8} ${vMainY} Z`} fill="#3B82F6" stroke="#1E40AF" strokeWidth={1.5} />
            {/* Vernier scale block (below main scale) */}
            <rect x={vMainX - 4} y={vMainY + 22} width={50} height={18} fill="#DBEAFE" stroke="#1E40AF" strokeWidth={1.5} />
            {/* Vernier ticks: 10 divisions slightly closer than 1 mm (0.9 mm each) */}
            {Array.from({ length: 11 }).map((_, i) => {
              const tx = vMainX - 4 + i * (45 / 10);
              return <line key={i} x1={tx} y1={vMainY + 22} x2={tx} y2={vMainY + 22 + (i === 0 || i === 10 ? 10 : i === 5 ? 8 : 6)} stroke="#1E40AF" strokeWidth={1} />;
            })}
            <text x={vMainX + 21} y={vMainY + 52} textAnchor="middle" fontSize={8} fontWeight="700" fill="#1E40AF">vernier</text>
          </motion.g>

          {/* Object being measured — cylinder between outer jaws */}
          <motion.rect animate={{ width: Math.max(2, opening * VPX_PER_MM - 8) }} transition={{ duration: 0.4 }} x={vMainX + 6} y={vMainY + 30} height={30} rx={4} fill="#FDE68A" stroke="#F59E0B" strokeWidth={1.5} />

          {/* Depth probe extending from right */}
          <line x1={vMainX + vMainW} y1={vMainY + 10} x2={vMainX + vMainW + 70} y2={vMainY + 10} stroke="#94A3B8" strokeWidth={3} />
          <text x={vMainX + vMainW + 38} y={vMainY - 2} textAnchor="middle" fontSize={9} fontWeight="700" fill="#475569">depth probe</text>

          {/* Labels */}
          <text x={vMainX - 4} y={vMainY + 86} fontSize={9} fontWeight="700" fill="#475569">outer jaws (external)</text>
          <text x={vMainX} y={vMainY - 46} fontSize={9} fontWeight="700" fill="#475569">inner jaws (internal)</text>
          <text x={300} y={350} textAnchor="middle" fontSize={12} fontWeight="700" fill="#1E40AF">Reading: {opening} mm  ·  Least Count = 0.1 mm</text>
          <text x={300} y={368} textAnchor="middle" fontSize={10} fill="#64748B">Slide the jaws to change the object size.</text>
        </>
      )}

      {currentStep === 1 && (
        <>
          {/* Screw gauge */}
          <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Screw Gauge (Micrometer)</text>

          {/* U-shaped frame */}
          <path d="M 120 220 L 120 130 L 250 130 L 250 200 L 240 200 L 240 140 L 130 140 L 130 220 Z" fill="#94A3B8" stroke="#475569" strokeWidth={1.5} />
          {/* Anvil — flat circular face */}
          <circle cx={140} cy={180} r={14} fill="#CBD5E1" stroke="#475569" strokeWidth={1.5} />
          <text x={140} y={224} textAnchor="middle" fontSize={9} fontWeight="700" fill="#475569">anvil</text>

          {/* Spindle (extends from barrel) */}
          <rect x={170} y={175} width={70} height={10} fill="#CBD5E1" stroke="#475569" strokeWidth={1} />
          {/* Barrel — horizontal cylinder with main scale */}
          <rect x={240} y={160} width={120} height={40} rx={6} fill="#E2E8F0" stroke="#475569" strokeWidth={1.5} />
          {/* Main scale on top of barrel */}
          {[0, 5, 10, 15, 20, 25].map((m) => {
            const tx = 240 + (m / 25) * 120;
            return (
              <g key={m}>
                <line x1={tx} y1={160} x2={tx} y2={154} stroke="#1E293B" strokeWidth={1.4} />
                <text x={tx} y={150} textAnchor="middle" fontSize={8} fontWeight="700" fill="#1E293B">{m}</text>
              </g>
            );
          })}
          <line x1={240} y1={180} x2={360} y2={180} stroke="#1E293B" strokeWidth={1} />

          {/* Thimble — rotating sleeve to the right */}
          <motion.g animate={{ rotate: thimbleAngle }} transition={{ duration: 0.6, ease: EASE }} style={{ transformOrigin: '420px 180px', transformBox: 'fill-box' }}>
            <rect x={360} y={140} width={120} height={80} rx={10} fill="#BFDBFE" stroke="#1E40AF" strokeWidth={1.5} />
            {/* 50 divisions on left edge of thimble */}
            {Array.from({ length: 51 }).map((_, i) => {
              const ty = 140 + (i / 50) * 80;
              const long = i % 10 === 0;
              return (
                <g key={i}>
                  <line x1={360} y1={ty} x2={360 + (long ? 10 : 6)} y2={ty} stroke="#1E40AF" strokeWidth={long ? 1.4 : 1} />
                  {long && <text x={372} y={ty + 3} fontSize={7} fontWeight="700" fill="#1E40AF">{i}</text>}
                </g>
              );
            })}
            <text x={420} y={184} textAnchor="middle" fontSize={9} fontWeight="700" fill="#1E40AF">thimble</text>
          </motion.g>

          {/* Object — wire between anvil and spindle */}
          <line x1={154} y1={180} x2={170} y2={180} stroke="#F59E0B" strokeWidth={4} strokeLinecap="round" />
          <text x={162} y={206} textAnchor="middle" fontSize={9} fontWeight="700" fill="#92400E">wire</text>

          <text x={300} y={290} textAnchor="middle" fontSize={12} fontWeight="700" fill="#1E40AF">Reading: {thimble} mm  ·  Least Count = 0.01 mm</text>
          <text x={300} y={310} textAnchor="middle" fontSize={10} fill="#64748B">Each rotation of the thimble advances the spindle by 0.5 mm.</text>
          <text x={300} y={355} textAnchor="middle" fontSize={10} fill="#64748B">Used to measure wire diameters, foil thickness, small balls.</text>
        </>
      )}

      {currentStep === 2 && (
        <>
          {/* Measuring tape — unrolling */}
          <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Measuring Tape</text>

          {/* Reel */}
          <circle cx={120} cy={200} r={60} fill="#E2E8F0" stroke="#475569" strokeWidth={2} />
          <circle cx={120} cy={200} r={22} fill="#CBD5E1" stroke="#475569" strokeWidth={1.5} />
          <text x={120} y={204} textAnchor="middle" fontSize={11} fontWeight="700" fill="#475569">tape</text>

          {/* Unrolled tape */}
          <motion.path
            d="M 180 200 L 540 200"
            stroke="#FDE68A"
            strokeWidth={32}
            strokeLinecap="square"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
          {/* Tape outline */}
          <rect x={180} y={184} width={360} height={32} fill="none" stroke="#92400E" strokeWidth={1.5} />
          {/* Tick marks every 1 cm */}
          {Array.from({ length: 19 }).map((_, i) => {
            const tx = 180 + i * 20;
            const long = i % 5 === 0;
            return (
              <g key={i}>
                <line x1={tx} y1={184} x2={tx} y2={184 + (long ? 14 : 8)} stroke="#1E293B" strokeWidth={long ? 1.4 : 1} />
                <line x1={tx} y1={216} x2={tx} y2={216 - (long ? 14 : 8)} stroke="#1E293B" strokeWidth={long ? 1.4 : 1} />
                {long && <text x={tx} y={232} textAnchor="middle" fontSize={9} fontWeight="700" fill="#1E293B">{i / 5 * 10}</text>}
              </g>
            );
          })}
          <text x={360} y={170} textAnchor="middle" fontSize={9} fontWeight="700" fill="#475569">scale in cm</text>
          <text x={360} y={258} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">Least Count = 1 mm  ·  Range up to several metres</text>
          <text x={300} y={350} textAnchor="middle" fontSize={10} fill="#64748B">Tape measures cover longer distances than a metre rule.</text>
        </>
      )}

      {currentStep === 3 && (
        <>
          {/* Comparison table */}
          <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Comparison of Length Instruments</text>

          {/* Header row */}
          <rect x={70} y={80} width={460} height={36} rx={6} fill="#DBEAFE" stroke="#1E40AF" strokeWidth={1.5} />
          <text x={170} y={103} textAnchor="middle" fontSize={12} fontWeight="700" fill="#1E40AF">Instrument</text>
          <text x={340} y={103} textAnchor="middle" fontSize={12} fontWeight="700" fill="#1E40AF">Range</text>
          <text x={480} y={103} textAnchor="middle" fontSize={12} fontWeight="700" fill="#1E40AF">Least Count</text>

          {[
            { name: 'Metre rule', range: '0–100 cm', lc: '1 mm', emoji: '📏' },
            { name: 'Vernier caliper', range: '0–15 cm',  lc: '0.1 mm', emoji: '🛠️' },
            { name: 'Screw gauge', range: '0–25 mm', lc: '0.01 mm', emoji: '🔩' },
            { name: 'Measuring tape', range: 'several m', lc: '1 mm', emoji: '📐' },
          ].map((row, i) => {
            const ry = 130 + i * 50;
            return (
              <g key={i}>
                <rect x={70} y={ry} width={460} height={42} rx={6} fill={i % 2 ? '#F9FAFB' : 'white'} stroke="#EDEDF5" strokeWidth={1.2} />
                <text x={92} y={ry + 26} fontSize={16}>{row.emoji}</text>
                <text x={170} y={ry + 27} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E293B">{row.name}</text>
                <text x={340} y={ry + 27} textAnchor="middle" fontSize={11} fill="#475569">{row.range}</text>
                <text x={480} y={ry + 27} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">{row.lc}</text>
              </g>
            );
          })}

          <text x={300} y={368} textAnchor="middle" fontSize={10} fill="#64748B">Choose the instrument that matches the required precision.</text>
        </>
      )}
    </>
  );
}


function renderUnitConversion(_step, _data, paramValues, currentStep) {
  const value = getParam(paramValues, 'value', 1);
  const presets = [
    { from: 'm',  to: 'cm', factor: 100,   label: 'Length: m → cm' },
    { from: 'kg', to: 'g',  factor: 1000,  label: 'Mass: kg → g' },
    { from: 's',  to: 'ms', factor: 1000,  label: 'Time: s → ms' },
    { from: 'km', to: 'm',  factor: 1000,  label: 'Length: km → m' },
  ];
  const p = presets[currentStep % presets.length];
  const out = value * p.factor;
  return (
    <>
      <text x="300" y="40" textAnchor="middle" fontSize={14} fontWeight="700" fill="#1E293B">{p.label}</text>
      <rect x={80} y={140} width={170} height={100} rx={14} fill="#EFF6FF" stroke="#3B82F6" strokeWidth={2} />
      <text x={165} y={185} textAnchor="middle" fontSize={28} fontWeight="700" fill="#1E40AF">{value}</text>
      <text x={165} y={215} textAnchor="middle" fontSize={14} fill="#475569">{p.from}</text>
      <Vec x1={265} y1={190} x2={335} y2={190} color="#7C3AED" />
      <text x={300} y={175} textAnchor="middle" fontSize={11} fontWeight="700" fill="#7C3AED">× {p.factor}</text>
      <rect x={350} y={140} width={170} height={100} rx={14} fill="#F5F3FF" stroke="#7C3AED" strokeWidth={2} />
      <text x={435} y={185} textAnchor="middle" fontSize={28} fontWeight="700" fill="#5B21B6">{out}</text>
      <text x={435} y={215} textAnchor="middle" fontSize={14} fill="#475569">{p.to}</text>
      <text x="300" y="290" textAnchor="middle" fontSize={11} fill="#64748B">SI prefixes scale powers of ten — moving the decimal point.</text>
    </>
  );
}

function renderMeasurementError(_step, _data, _params, currentStep) {
  const tickX = (i) => 100 + i * 40;
  const trueLen = 8;
  const measured = currentStep >= 1 ? 7.6 : trueLen;
  const trueX = tickX(trueLen);
  const measuredX = tickX(measured);
  return (
    <>
      {/* Ruler body */}
      <rect x={80} y={170} width={460} height={56} rx={6} fill="#FDE68A" stroke="#F59E0B" strokeWidth={2} />
      {Array.from({ length: 11 }).map((_, i) => (
        <g key={i}>
          <line x1={tickX(i)} y1={170} x2={tickX(i)} y2={i % 5 === 0 ? 200 : 190} stroke="#92400E" strokeWidth={i % 5 === 0 ? 2 : 1} />
          {i % 2 === 0 && <text x={tickX(i)} y={218} textAnchor="middle" fontSize={10} fontWeight="700" fill="#78350F">{i}</text>}
        </g>
      ))}
      {/* True value marker */}
      <line x1={trueX} y1={130} x2={trueX} y2={240} stroke="#16A34A" strokeWidth={3} />
      <text x={trueX} y={120} textAnchor="middle" fontSize={11} fontWeight="700" fill="#15803D">True: 8.0 cm</text>
      {/* Measured marker */}
      {currentStep >= 1 && (
        <>
          <line x1={measuredX} y1={130} x2={measuredX} y2={240} stroke="#DC2626" strokeWidth={3} strokeDasharray="5 4" />
          <text x={measuredX} y={252} textAnchor="middle" fontSize={11} fontWeight="700" fill="#991B1B">Measured: 7.6 cm</text>
        </>
      )}
      {/* Error shading */}
      {currentStep >= 2 && (
        <rect x={Math.min(trueX, measuredX)} y={140} width={Math.abs(trueX - measuredX)} height={100} fill="#FCA5A5" fillOpacity={0.4} />
      )}
      {currentStep >= 3 && (
        <text x="300" y="290" textAnchor="middle" fontSize={12} fontWeight="700" fill="#1E293B">Absolute error = |measured − true| = 0.4 cm · Relative = 5%</text>
      )}
    </>
  );
}

function renderSignificantFigures(_step, _data, _params, currentStep) {
  const digits = ['0', '.', '0', '0', '4', '3', '0'];
  const sig = [false, false, false, false, true, true, currentStep >= 2];
  return (
    <>
      <text x="300" y="80" textAnchor="middle" fontSize={14} fontWeight="700" fill="#1E293B">Significant Figures</text>
      <g transform="translate(140 180)">
        {digits.map((d, i) => (
          <g key={i}>
            <rect x={i * 50} y={-40} width={44} height={80} rx={8} fill={currentStep >= 1 && sig[i] ? '#DBEAFE' : '#F3F4F6'} stroke={currentStep >= 1 && sig[i] ? '#3B82F6' : '#CBD5E1'} strokeWidth={2} />
            <text x={i * 50 + 22} y={8} textAnchor="middle" fontSize={28} fontWeight="700" fill={currentStep >= 1 && sig[i] ? '#1E40AF' : '#475569'}>{d}</text>
          </g>
        ))}
      </g>
      {currentStep === 0 && <text x="300" y="320" textAnchor="middle" fontSize={11} fill="#64748B">All digits visible.</text>}
      {currentStep === 1 && <text x="300" y="320" textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">Leading zeros are NOT significant. First non-zero starts the count.</text>}
      {currentStep === 2 && <text x="300" y="320" textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">Trailing zeros after the decimal ARE significant. 3 sig figs total.</text>}
      {currentStep >= 3 && <text x="300" y="320" textAnchor="middle" fontSize={11} fontWeight="700" fill="#16A34A">Final: 3 significant figures (4, 3, 0).</text>}
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CH 2 — Kinematics
// ─────────────────────────────────────────────────────────────────────────────

function renderScalarsVectors(_step, _data, _params, currentStep) {
  return (
    <>
      <text x={170} y={70} textAnchor="middle" fontSize={14} fontWeight="700" fill="#475569">Scalar</text>
      <text x={440} y={70} textAnchor="middle" fontSize={14} fontWeight="700" fill="#475569">Vector</text>
      <line x1={300} y1={50} x2={300} y2={360} stroke="#E5E7EB" strokeWidth={1} strokeDasharray="4 4" />
      {/* Scalar side */}
      <rect x={70} y={100} width={200} height={120} rx={12} fill="#F0FDF4" stroke="#16A34A" strokeWidth={2} />
      <text x={170} y={140} textAnchor="middle" fontSize={22} fontWeight="700" fill="#15803D">50 km</text>
      <text x={170} y={165} textAnchor="middle" fontSize={11} fill="#166534">magnitude only</text>
      <text x={170} y={200} textAnchor="middle" fontSize={10} fill="#475569">e.g. distance, mass, time</text>
      {/* Vector side */}
      <rect x={330} y={100} width={200} height={120} rx={12} fill="#EFF6FF" stroke="#3B82F6" strokeWidth={2} />
      <Vec x1={360} y1={160} x2={500} y2={160} color="#1E40AF" width={3} />
      <text x={430} y={140} textAnchor="middle" fontSize={14} fontWeight="700" fill="#1E40AF">50 km East</text>
      <text x={430} y={200} textAnchor="middle" fontSize={10} fill="#475569">magnitude + direction</text>
      {currentStep >= 1 && (
        <>
          <text x="300" y={260} textAnchor="middle" fontSize={12} fontWeight="700" fill="#1E293B">Vector addition: tail-to-tip</text>
          <Vec x1={150} y1={320} x2={250} y2={320} color="#3B82F6" />
          <Vec x1={250} y1={320} x2={310} y2={280} color="#3B82F6" />
          <Vec x1={150} y1={320} x2={310} y2={280} color="#EF4444" width={3} label="resultant" />
        </>
      )}
    </>
  );
}

function renderMotionTypes(_step, _data, _params, currentStep) {
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={14} fontWeight="700" fill="#1E293B">Types of Motion</text>
      {/* Linear (left) */}
      <g>
        <text x={110} y={90} textAnchor="middle" fontSize={12} fontWeight="700" fill="#475569">Linear</text>
        <line x1={40} y1={170} x2={180} y2={170} stroke="#94A3B8" strokeWidth={2} />
        <motion.circle animate={{ cx: currentStep === 0 || currentStep >= 3 ? [55, 165, 55] : 110 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} cy={160} r={14} fill={PHYS_COLORS.velocity.fill} stroke={PHYS_COLORS.velocity.stroke} strokeWidth={2} />
      </g>
      {/* Rotational (middle) */}
      <g>
        <text x={300} y={90} textAnchor="middle" fontSize={12} fontWeight="700" fill="#475569">Rotational</text>
        <circle cx={300} cy={170} r={50} fill="none" stroke="#94A3B8" strokeWidth={2} strokeDasharray="4 4" />
        <motion.g animate={{ rotate: currentStep === 1 || currentStep >= 3 ? 360 : 0 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} style={{ transformOrigin: '300px 170px', transformBox: 'fill-box' }}>
          <line x1={300} y1={170} x2={300} y2={120} stroke="#3B82F6" strokeWidth={3} />
          <circle cx={300} cy={120} r={10} fill={PHYS_COLORS.velocity.fill} stroke={PHYS_COLORS.velocity.stroke} strokeWidth={2} />
        </motion.g>
        <circle cx={300} cy={170} r={5} fill="#1E293B" />
      </g>
      {/* Oscillatory (right) */}
      <g>
        <text x={490} y={90} textAnchor="middle" fontSize={12} fontWeight="700" fill="#475569">Oscillatory</text>
        <line x1={490} y1={110} x2={490} y2={140} stroke="#94A3B8" strokeWidth={2} />
        <motion.g animate={{ rotate: currentStep === 2 || currentStep >= 3 ? [-25, 25, -25] : 0 }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} style={{ transformOrigin: '490px 140px', transformBox: 'fill-box' }}>
          <line x1={490} y1={140} x2={490} y2={210} stroke="#3B82F6" strokeWidth={3} />
          <circle cx={490} cy={215} r={14} fill={PHYS_COLORS.velocity.fill} stroke={PHYS_COLORS.velocity.stroke} strokeWidth={2} />
        </motion.g>
      </g>
      <text x="300" y={300} textAnchor="middle" fontSize={11} fill="#64748B">
        {currentStep === 0 ? 'Linear: along a straight line' : currentStep === 1 ? 'Rotational: around a fixed axis' : currentStep === 2 ? 'Oscillatory: back and forth about a mean position' : 'All three motions can co-exist (a rolling wheel).'}
      </text>
    </>
  );
}

function renderDistanceDisplacement(_step, _data, _params, currentStep) {
  const path = 'M 100 280 Q 200 100, 320 200 T 500 240';
  return (
    <>
      <Grid x={60} y={60} w={480} h={280} />
      <path d={path} stroke="#94A3B8" strokeWidth={2} fill="none" strokeDasharray="6 4" />
      {currentStep >= 2 && (
        <Vec x1={100} y1={280} x2={500} y2={240} color="#EF4444" width={3.5} label="displacement" labelColor="#991B1B" />
      )}
      <motion.path
        d={path}
        stroke="#3B82F6"
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: currentStep >= 1 ? 1 : 0 }}
        transition={{ duration: 1.5, ease: 'easeOut' }}
      />
      <circle cx={100} cy={280} r={6} fill="#16A34A" />
      <text x={86} y={300} fontSize={10} fontWeight="700" fill="#15803D">start</text>
      <circle cx={500} cy={240} r={6} fill="#DC2626" />
      <text x={500} y={224} fontSize={10} fontWeight="700" fill="#991B1B">end</text>
      <text x="300" y={45} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E293B">Distance (blue path) ≠ Displacement (red arrow)</text>
    </>
  );
}

function renderVelocityTimeGraph(_step, _data, paramValues, currentStep) {
  const u = getParam(paramValues, 'u', 5);
  const a = getParam(paramValues, 'a', 2);
  const tMax = 8;
  const vMax = 25;
  const ox = 80, oy = 320;
  const scaleX = 440 / tMax;
  const scaleY = 240 / vMax;
  // Different scenarios per step
  const scenarios = [
    { a: 0,    label: 'Uniform motion (a = 0)' },
    { a: a,    label: `Acceleration (a = ${a} m/s²)` },
    { a: -2,   label: 'Deceleration (a = −2 m/s²)' },
    { a: a,    label: 'Area under graph = displacement' },
  ];
  const sc = scenarios[Math.min(currentStep, 3)];
  const vAtT = (t) => Math.max(0, u + sc.a * t);
  const points = [];
  for (let t = 0; t <= tMax; t += 0.2) {
    points.push(`${ox + t * scaleX},${oy - vAtT(t) * scaleY}`);
  }
  const fillPoints = `${ox},${oy} ${points.join(' ')} ${ox + tMax * scaleX},${oy}`;
  return (
    <>
      <Axes ox={ox} oy={oy} w={440} h={240} xLabel="t (s)" yLabel="v (m/s)" />
      {currentStep >= 3 && (
        <polygon points={fillPoints} fill="#FDE68A" fillOpacity={0.6} stroke="none" />
      )}
      <motion.polyline
        points={points.join(' ')}
        fill="none"
        stroke="#3B82F6"
        strokeWidth={3}
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1, ease: 'easeOut' }}
      />
      <text x="300" y={45} textAnchor="middle" fontSize={12} fontWeight="700" fill="#1E293B">{sc.label}</text>
      <text x="300" y={365} textAnchor="middle" fontSize={11} fill="#64748B">v = u + at &nbsp;|&nbsp; u = {u} m/s · a = {sc.a} m/s² · v(t=4) = {u + sc.a * 4} m/s</text>
    </>
  );
}

function renderAccelerationAnimation(_step, _data, _params, currentStep) {
  // dot spacing scenarios: equal, increasing, decreasing
  const spacing = currentStep === 0 ? [60, 120, 180, 240, 300, 360, 420] :
                  currentStep === 1 ? [60, 100, 160, 240, 340, 460] :
                  currentStep === 2 ? [60, 180, 260, 320, 360, 380] :
                  [60, 100, 160, 240, 340, 460];
  const label = currentStep === 0 ? 'Constant velocity — equal spacing' :
                currentStep === 1 ? 'Accelerating — spacing increases' :
                currentStep === 2 ? 'Decelerating — spacing decreases' :
                'a = (v − u) / t';
  return (
    <>
      <Ground y={300} />
      {/* Position trail dots */}
      {spacing.map((x, i) => (
        <circle key={i} cx={60 + x} cy={300} r={4} fill="#94A3B8" />
      ))}
      {/* Object with velocity arrow */}
      <motion.g animate={{ x: spacing[spacing.length - 1] }} transition={{ duration: 1.5, ease: 'easeOut' }}>
        <rect x={60 - 24} y={300 - 48} width={48} height={48} rx={6} fill={PHYS_COLORS.velocity.fill} stroke={PHYS_COLORS.velocity.stroke} strokeWidth={2} />
        <text x={60} y={300 - 22} textAnchor="middle" fontSize={14} fontWeight="700" fill="#1E40AF">→</text>
      </motion.g>
      <text x="300" y={50} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">{label}</text>
      {currentStep >= 3 && (
        <text x="300" y={360} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">a = (v − u) / t  · units: m/s²</text>
      )}
    </>
  );
}

function renderEquationsOfMotion(_step, _data, paramValues, currentStep) {
  const u = getParam(paramValues, 'u', 5);
  const a = getParam(paramValues, 'a', 2);
  const t = getParam(paramValues, 't', 4);
  const v = u + a * t;
  const s = u * t + 0.5 * a * t * t;
  const v2 = u * u + 2 * a * s;
  const eqs = [
    { eq: 'v = u + at', val: v.toFixed(1), unit: 'm/s' },
    { eq: 's = ut + ½at²', val: s.toFixed(1), unit: 'm' },
    { eq: 'v² = u² + 2as', val: v2.toFixed(1), unit: '(m/s)²' },
  ];
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Equations of Motion (uniform acceleration)</text>
      {eqs.map((e, i) => {
        const highlight = i === currentStep || currentStep >= 3;
        const y = 90 + i * 90;
        return (
          <g key={i}>
            <rect x={70} y={y} width={460} height={70} rx={12} fill={highlight ? '#EFF6FF' : '#F9FAFB'} stroke={highlight ? '#3B82F6' : '#E5E7EB'} strokeWidth={2} />
            <text x={100} y={y + 42} fontSize={20} fontWeight="700" fill="#1E40AF">{e.eq}</text>
            <text x={510} y={y + 30} textAnchor="end" fontSize={11} fill="#475569">= </text>
            <text x={510} y={y + 50} textAnchor="end" fontSize={18} fontWeight="700" fill="#1E293B">{e.val} {e.unit}</text>
          </g>
        );
      })}
      <text x="300" y={370} textAnchor="middle" fontSize={11} fill="#64748B">u={u} · a={a} · t={t} (set via sliders)</text>
    </>
  );
}

function renderGravityMotion(_step, _data, _params, currentStep) {
  const g = 9.8;
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Motion Under Gravity (g = 9.8 m/s²)</text>
      <Ground y={350} x1={50} x2={550} />
      {/* Left: free fall */}
      <text x={150} y={80} textAnchor="middle" fontSize={11} fontWeight="700" fill="#475569">Free fall</text>
      <motion.circle
        animate={{ cy: currentStep === 0 || currentStep >= 2 ? [100, 340] : 100 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeIn' }}
        cx={150}
        r={16}
        fill={PHYS_COLORS.mass.fill}
        stroke={PHYS_COLORS.mass.stroke}
        strokeWidth={2}
      />
      <Vec x1={150} y1={100} x2={150} y2={160} color="#EF4444" label="g" />
      {/* Right: thrown up */}
      <text x={450} y={80} textAnchor="middle" fontSize={11} fontWeight="700" fill="#475569">Thrown upward</text>
      <motion.circle
        animate={{ cy: currentStep === 1 || currentStep >= 2 ? [340, 120, 340] : 340 }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        cx={450}
        r={16}
        fill={PHYS_COLORS.velocity.fill}
        stroke={PHYS_COLORS.velocity.stroke}
        strokeWidth={2}
      />
      <Vec x1={450} y1={340} x2={450} y2={280} color="#3B82F6" label="u" />
      {currentStep >= 3 && (
        <text x="300" y={385} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">Same g acts on every object — motion is relative to the observer.</text>
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CH 3 — Dynamics
// ─────────────────────────────────────────────────────────────────────────────

function renderNewtonsLaws(_step, _data, paramValues, currentStep) {
  const F = getParam(paramValues, 'F', 10);
  const m = getParam(paramValues, 'm', 2);
  const a = (F / m).toFixed(1);
  // 0: 1st law at rest, 1: 1st law in motion, 2: 2nd law F=ma, 3: 3rd law action-reaction, 4: recap
  return (
    <>
      <Ground y={300} />
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">
        {currentStep === 0 && '1st Law — Inertia at rest'}
        {currentStep === 1 && '1st Law — Inertia in motion'}
        {currentStep === 2 && `2nd Law — F = ma  (F=${F}N, m=${m}kg → a=${a} m/s²)`}
        {currentStep === 3 && '3rd Law — Action & Reaction'}
        {currentStep >= 4 && 'Recap — Inertia · F=ma · Action ↔ Reaction'}
      </text>
      {/* Step 0/1/2 single block */}
      {currentStep <= 2 && (
        <>
          <motion.g animate={{ x: currentStep === 0 ? 0 : currentStep === 1 ? [0, 200, 0] : [0, 200] }} transition={{ duration: currentStep === 1 ? 4 : 1.5, repeat: currentStep === 1 ? Infinity : 0, ease: 'linear' }}>
            <rect x={120} y={252} width={48} height={48} rx={5} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
            <text x={144} y={282} textAnchor="middle" fontSize={11} fontWeight="700" fill="#374151">{m} kg</text>
          </motion.g>
          {currentStep === 2 && <Vec x1={170} y1={276} x2={170 + F * 6} y2={276} color="#EF4444" width={3} label={`F=${F}N`} />}
          {currentStep === 1 && (
            <>
              <text x={250} y={230} fontSize={11} fontWeight="700" fill="#16A34A">No friction → constant velocity</text>
            </>
          )}
          {currentStep === 0 && (
            <text x={250} y={230} fontSize={11} fontWeight="700" fill="#475569">Net force = 0 → object stays at rest</text>
          )}
        </>
      )}
      {/* Step 3: two objects pushing */}
      {currentStep === 3 && (
        <>
          <rect x={140} y={252} width={48} height={48} rx={5} fill={PHYS_COLORS.velocity.fill} stroke={PHYS_COLORS.velocity.stroke} strokeWidth={2} />
          <rect x={410} y={252} width={48} height={48} rx={5} fill={PHYS_COLORS.force.fill} stroke={PHYS_COLORS.force.stroke} strokeWidth={2} />
          <Vec x1={195} y1={276} x2={275} y2={276} color="#EF4444" label="action" />
          <Vec x1={405} y1={276} x2={325} y2={276} color="#3B82F6" label="reaction" />
          <text x="300" y={230} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E293B">Equal in magnitude, opposite in direction</text>
        </>
      )}
      {currentStep >= 4 && (
        <>
          <text x="300" y={180} textAnchor="middle" fontSize={12} fontWeight="700" fill="#475569">Three pillars of mechanics — they hold for every classical motion.</text>
        </>
      )}
    </>
  );
}

function renderMassWeight(_step, _data, paramValues, currentStep) {
  const m = getParam(paramValues, 'm', 10);
  const g = currentStep === 0 ? 9.8 : currentStep === 1 ? 1.6 : currentStep === 2 ? 24.8 : 9.8;
  const planet = currentStep === 0 ? 'Earth' : currentStep === 1 ? 'Moon' : currentStep === 2 ? 'Jupiter' : 'Earth';
  const W = (m * g).toFixed(1);
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Mass vs Weight — On {planet}</text>
      {/* Object */}
      <Ground y={300} x1={200} x2={400} />
      <rect x={272} y={252} width={48} height={48} rx={5} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
      <text x={296} y={282} textAnchor="middle" fontSize={11} fontWeight="700" fill="#374151">{m} kg</text>
      {/* Weight arrow downward */}
      <Vec x1={296} y1={300} x2={296} y2={300 + W * 2} color="#EF4444" width={3} label={`W=${W}N`} />
      {/* Bars */}
      <text x={130} y={130} textAnchor="middle" fontSize={11} fontWeight="700" fill="#475569">Mass</text>
      <Bar x={110} y={140} w={40} h={150} fill="#94A3B8" value={1} label={`${m} kg`} />
      <text x={470} y={130} textAnchor="middle" fontSize={11} fontWeight="700" fill="#475569">Weight</text>
      <Bar x={450} y={140} w={40} h={150} fill="#EF4444" value={Math.min(1, m * g / 250)} label={`${W} N`} />
      <text x="300" y={370} textAnchor="middle" fontSize={11} fill="#64748B">W = mg · g({planet}) = {g} m/s² — mass invariant, weight changes.</text>
    </>
  );
}

function renderFrictionForce(_step, _data, paramValues, currentStep) {
  const Fapp = getParam(paramValues, 'F', 10);
  const muS = 0.4, muK = 0.3, normal = 20;
  const fMaxStatic = muS * normal;
  const moving = Fapp > fMaxStatic;
  const friction = moving ? muK * normal : Fapp;
  return (
    <>
      <Ground y={300} />
      <motion.g animate={{ x: moving ? [0, 80, 0] : 0 }} transition={{ duration: 2, repeat: Infinity }}>
        <rect x={140} y={252} width={64} height={48} rx={5} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
        <text x={172} y={282} textAnchor="middle" fontSize={11} fontWeight="700" fill="#374151">m</text>
      </motion.g>
      {/* Applied force */}
      <Vec x1={205} y1={276} x2={205 + Fapp * 3} y2={276} color="#3B82F6" width={3} label={`F=${Fapp}`} labelColor="#1E40AF" />
      {/* Friction force */}
      <Vec x1={140} y1={276} x2={140 - friction * 3} y2={276} color="#EF4444" width={3} label={`f=${friction.toFixed(1)}`} labelColor="#991B1B" />
      {/* Normal up */}
      <Vec x1={172} y1={252} x2={172} y2={210} color="#16A34A" width={2} label="N" />
      {/* Weight down */}
      <Vec x1={172} y1={300} x2={172} y2={340} color="#6B7280" width={2} label="W" />
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">
        {moving ? `Kinetic friction (μk·N = ${(muK * normal).toFixed(1)} N)` : `Static friction (matches applied force)`}
      </text>
      {/* Graph mini */}
      <g transform="translate(380 60)">
        <rect x={0} y={0} width={180} height={140} rx={6} fill="#F9FAFB" stroke="#E5E7EB" />
        <line x1={10} y1={130} x2={170} y2={130} stroke="#475569" strokeWidth={1} />
        <line x1={10} y1={130} x2={10} y2={10} stroke="#475569" strokeWidth={1} />
        <text x={20} y={20} fontSize={9} fontWeight="700" fill="#475569">friction</text>
        <text x={160} y={144} fontSize={9} fontWeight="700" fill="#475569" textAnchor="end">applied</text>
        {/* Static rising */}
        <line x1={10} y1={130} x2={70} y2={130 - 60} stroke="#3B82F6" strokeWidth={2} />
        {/* Threshold drop */}
        <line x1={70} y1={130 - 60} x2={70} y2={130 - 45} stroke="#EF4444" strokeDasharray="3 3" strokeWidth={2} />
        {/* Kinetic flat */}
        <line x1={70} y1={130 - 45} x2={170} y2={130 - 45} stroke="#16A34A" strokeWidth={2} />
        <circle cx={Math.min(70 + (Fapp - fMaxStatic) * 3, 170)} cy={moving ? 130 - 45 : 130 - Fapp * 4} r={3.5} fill="#1E293B" />
      </g>
    </>
  );
}

function renderMomentumImpulse(_step, _data, _params, currentStep) {
  const m = 2;
  const u = 0;
  const F = 8;
  const t = 0.5;
  const v = u + (F * t) / m;
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Impulse = F · Δt = Δp</text>
      <Ground y={300} />
      <motion.g animate={{ x: currentStep === 0 ? 0 : currentStep >= 1 ? 200 : 0 }} transition={{ duration: 0.8 }}>
        <rect x={140} y={252} width={48} height={48} rx={5} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
        <text x={164} y={282} textAnchor="middle" fontSize={11} fontWeight="700" fill="#374151">{m} kg</text>
      </motion.g>
      {currentStep >= 1 && <Vec x1={188} y1={276} x2={260} y2={276} color="#EF4444" width={3} label={`F=${F}N`} />}
      {currentStep === 0 && <text x={164} y={230} textAnchor="middle" fontSize={10} fontWeight="700" fill="#475569">u = 0 m/s</text>}
      {currentStep >= 2 && (
        <>
          <text x={400} y={230} textAnchor="middle" fontSize={10} fontWeight="700" fill="#1E40AF">v = {v} m/s</text>
          <text x="300" y={350} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">
            Impulse = {F} × {t} = {F * t} N·s · Δp = m(v−u) = {m * v} kg·m/s
          </text>
        </>
      )}
    </>
  );
}

function renderMomentumCollision(_step, _data, paramValues, currentStep) {
  const m1 = getParam(paramValues, 'm1', 2);
  const m2 = getParam(paramValues, 'm2', 3);
  const u1 = getParam(paramValues, 'u1', 6);
  const u2 = getParam(paramValues, 'u2', -2);
  const totalP = m1 * u1 + m2 * u2;
  const elastic = currentStep < 3;
  // Elastic 1-D:
  const v1e = ((m1 - m2) * u1 + 2 * m2 * u2) / (m1 + m2);
  const v2e = ((m2 - m1) * u2 + 2 * m1 * u1) / (m1 + m2);
  // Inelastic (stick together):
  const vI = totalP / (m1 + m2);
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">
        {elastic ? 'Elastic collision — both bounce' : 'Inelastic collision — stick together'}
      </text>
      <Ground y={300} />
      <motion.g animate={{ x: currentStep === 0 ? 0 : currentStep === 1 ? 150 : currentStep === 2 ? (v1e > 0 ? 220 : 80) : 160 }} transition={{ duration: 1 }}>
        <rect x={100} y={258} width={50} height={42} rx={4} fill={PHYS_COLORS.velocity.fill} stroke={PHYS_COLORS.velocity.stroke} strokeWidth={2} />
        <text x={125} y={282} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">{m1}</text>
      </motion.g>
      <motion.g animate={{ x: currentStep === 0 ? 0 : currentStep === 1 ? -100 : currentStep === 2 ? (v2e > 0 ? 60 : -120) : 0 }} transition={{ duration: 1 }}>
        <rect x={420} y={258} width={50} height={42} rx={4} fill={PHYS_COLORS.force.fill} stroke={PHYS_COLORS.force.stroke} strokeWidth={2} />
        <text x={445} y={282} textAnchor="middle" fontSize={11} fontWeight="700" fill="#991B1B">{m2}</text>
      </motion.g>
      {currentStep === 0 && (
        <>
          <Vec x1={155} y1={232} x2={155 + u1 * 8} y2={232} color="#1E40AF" label={`u₁=${u1}`} />
          <Vec x1={420} y1={232} x2={420 + u2 * 8} y2={232} color="#991B1B" label={`u₂=${u2}`} />
        </>
      )}
      <text x="300" y={360} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">
        Total p (before) = {totalP.toFixed(1)} = Total p (after) — conservation holds
      </text>
      {currentStep >= 2 && (
        <text x="300" y={380} textAnchor="middle" fontSize={10} fill="#64748B">
          {elastic ? `v₁=${v1e.toFixed(1)}, v₂=${v2e.toFixed(1)} m/s` : `v(stuck) = ${vI.toFixed(1)} m/s`}
        </text>
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CH 4 — Turning Effects of Force
// ─────────────────────────────────────────────────────────────────────────────

function renderParallelForces(_step, _data, _params, currentStep) {
  const F1 = 10, F2 = currentStep >= 1 ? 6 : 10;
  const opposite = currentStep === 2;
  const result = opposite ? F1 - F2 : F1 + F2;
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">
        {currentStep === 0 ? 'Like parallel — same direction' : opposite ? 'Unlike parallel — opposite direction' : 'Adding parallel forces'}
      </text>
      <rect x={150} y={180} width={300} height={48} rx={6} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
      <Vec x1={200} y1={170} x2={200 + F1 * 4} y2={170} color="#EF4444" width={3} label={`F₁=${F1}`} />
      <Vec x1={opposite ? 400 + F2 * 4 : 400} y1={170} x2={opposite ? 400 : 400 + F2 * 4} y2={170} color="#3B82F6" width={3} label={`F₂=${F2}`} />
      <Vec x1={250} y1={260} x2={250 + result * 4} y2={260} color="#16A34A" width={3.5} label={`R=${result}`} />
      <text x="300" y={340} textAnchor="middle" fontSize={11} fill="#64748B">
        {opposite ? 'Resultant = larger − smaller, direction of larger' : 'Resultant = sum of all forces'}
      </text>
    </>
  );
}

function renderTorqueMoment(_step, _data, paramValues, _currentStep) {
  const F = getParam(paramValues, 'F', 10);
  const d = getParam(paramValues, 'd', 2);
  const moment = F * d;
  // Rotate beam slightly to indicate direction
  const angle = Math.min(15, moment / 5);
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Moment = F × d = {F} × {d} = {moment} N·m</text>
      {/* Fulcrum */}
      <polygon points="290,290 310,290 300,260" fill={PHYS_COLORS.ground} />
      <line x1={50} y1={310} x2={550} y2={310} stroke="#475569" strokeWidth={1} />
      {/* Beam rotating */}
      <motion.g animate={{ rotate: -angle }} transition={{ duration: 0.6, ease: EASE }} style={{ transformOrigin: '300px 260px', transformBox: 'fill-box' }}>
        <rect x={100} y={252} width={400} height={16} rx={4} fill="#D1D5DB" stroke="#6B7280" strokeWidth={1.5} />
        <line x1={300} y1={260} x2={300 + d * 60} y2={260} stroke="#3B82F6" strokeWidth={2} strokeDasharray="4 4" />
        <text x={300 + d * 30} y={250} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">d = {d} m</text>
        {/* Force down at distance d */}
        <Vec x1={300 + d * 60} y1={220} x2={300 + d * 60} y2={260 - F * 0.5 - 6 + F * 3} color="#EF4444" width={3} label={`F=${F}N`} />
      </motion.g>
      <text x="300" y={355} textAnchor="middle" fontSize={11} fill="#64748B">Greater force or greater distance → greater turning effect.</text>
    </>
  );
}

function renderForceResolution(_step, _data, paramValues, currentStep) {
  const theta = getParam(paramValues, 'theta', 30);
  const F = 50;
  const rad = (theta * Math.PI) / 180;
  const Fx = F * Math.cos(rad);
  const Fy = F * Math.sin(rad);
  const ox = 200, oy = 280;
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Resolving F at θ = {theta}°</text>
      {/* Axes */}
      <line x1={ox - 30} y1={oy} x2={ox + 280} y2={oy} stroke="#94A3B8" strokeWidth={1} />
      <line x1={ox} y1={oy + 30} x2={ox} y2={oy - 220} stroke="#94A3B8" strokeWidth={1} />
      {/* Resultant */}
      <Vec x1={ox} y1={oy} x2={ox + Fx * 4} y2={oy - Fy * 4} color="#EF4444" width={3.5} label={`F=${F}N`} />
      {/* Components */}
      {currentStep >= 1 && <Vec x1={ox} y1={oy} x2={ox + Fx * 4} y2={oy} color="#3B82F6" width={2.5} label={`Fx=${Fx.toFixed(1)}`} />}
      {currentStep >= 2 && <Vec x1={ox + Fx * 4} y1={oy} x2={ox + Fx * 4} y2={oy - Fy * 4} color="#16A34A" width={2.5} label={`Fy=${Fy.toFixed(1)}`} />}
      {/* Angle arc */}
      <path d={`M ${ox + 30} ${oy} A 30 30 0 0 0 ${ox + 30 * Math.cos(rad)} ${oy - 30 * Math.sin(rad)}`} fill="none" stroke="#7C3AED" strokeWidth={1.5} />
      <text x={ox + 45} y={oy - 8} fontSize={11} fontWeight="700" fill="#7C3AED">θ</text>
      <text x="300" y={360} textAnchor="middle" fontSize={11} fill="#64748B">Fx = F·cos θ &nbsp;|&nbsp; Fy = F·sin θ</text>
    </>
  );
}

function renderCoupleRotation(_step, _data, _params, currentStep) {
  const angle = currentStep * 30;
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Couple — Equal & opposite forces → Pure rotation</text>
      <motion.g animate={{ rotate: angle }} transition={{ duration: 0.8, ease: EASE }} style={{ transformOrigin: '300px 220px', transformBox: 'fill-box' }}>
        <rect x={200} y={210} width={200} height={20} rx={4} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
        <circle cx={300} cy={220} r={4} fill="#1E293B" />
        <Vec x1={210} y1={220} x2={210} y2={170} color="#EF4444" width={3} label="F" />
        <Vec x1={390} y1={220} x2={390} y2={270} color="#3B82F6" width={3} label="F" />
      </motion.g>
      <text x="300" y={360} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">Couple moment = F × d (perpendicular distance)</text>
      <text x="300" y={380} textAnchor="middle" fontSize={11} fill="#64748B">No net translation — only rotation. Turning a steering wheel = couple.</text>
    </>
  );
}

function renderCentreOfGravity(_step, _data, _params, currentStep) {
  // Irregular shape with CG marker
  const shape = 'M 200 280 L 250 130 L 360 110 L 420 230 L 380 310 Z';
  const cg = { x: 320, y: 230 };
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">
        {currentStep === 0 ? 'Plumb line from point A' : currentStep === 1 ? 'Plumb line from point B' : 'Intersection = Centre of Gravity'}
      </text>
      <path d={shape} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
      {/* Hang points */}
      <circle cx={250} cy={130} r={4} fill="#7C3AED" />
      {currentStep >= 1 && <circle cx={420} cy={230} r={4} fill="#7C3AED" />}
      {/* Plumb lines */}
      {currentStep >= 0 && <line x1={250} y1={130} x2={cg.x} y2={cg.y} stroke="#EF4444" strokeWidth={2} strokeDasharray={currentStep === 0 ? 'none' : '4 4'} />}
      {currentStep >= 1 && <line x1={420} y1={230} x2={cg.x} y2={cg.y} stroke="#3B82F6" strokeWidth={2} strokeDasharray={currentStep === 1 ? 'none' : '4 4'} />}
      {/* CG marker */}
      {currentStep >= 2 && (
        <>
          <circle cx={cg.x} cy={cg.y} r={10} fill="#FDE68A" stroke="#F59E0B" strokeWidth={2.5} />
          <line x1={cg.x - 6} y1={cg.y} x2={cg.x + 6} y2={cg.y} stroke="#92400E" strokeWidth={2} />
          <line x1={cg.x} y1={cg.y - 6} x2={cg.x} y2={cg.y + 6} stroke="#92400E" strokeWidth={2} />
        </>
      )}
      <text x="300" y={370} textAnchor="middle" fontSize={11} fill="#64748B">Two plumb lines from different hang points intersect at the CG.</text>
    </>
  );
}

function renderEquilibriumBeam(_step, _data, paramValues, _currentStep) {
  const m1 = getParam(paramValues, 'm1', 3);
  const d1 = getParam(paramValues, 'd1', 2);
  const m2 = getParam(paramValues, 'm2', 2);
  const d2 = getParam(paramValues, 'd2', 3);
  const M1 = m1 * d1;
  const M2 = m2 * d2;
  const balanced = Math.abs(M1 - M2) < 0.1;
  const tilt = balanced ? 0 : (M1 > M2 ? -12 : 12);
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Principle of Moments</text>
      <polygon points="290,310 310,310 300,280" fill={PHYS_COLORS.ground} />
      <Ground y={330} />
      <motion.g animate={{ rotate: tilt }} transition={{ duration: 0.6, ease: EASE }} style={{ transformOrigin: '300px 280px', transformBox: 'fill-box' }}>
        <rect x={100} y={272} width={400} height={16} rx={4} fill="#D1D5DB" stroke="#6B7280" strokeWidth={1.5} />
        {/* Mass 1 left */}
        <rect x={300 - d1 * 40 - 20} y={272 - m1 * 10 - 4} width={40} height={m1 * 10} fill={PHYS_COLORS.velocity.fill} stroke={PHYS_COLORS.velocity.stroke} strokeWidth={1.5} />
        <text x={300 - d1 * 40} y={272 - m1 * 5 + 4} textAnchor="middle" fontSize={10} fontWeight="700" fill="#1E40AF">{m1}kg</text>
        {/* Mass 2 right */}
        <rect x={300 + d2 * 40 - 20} y={272 - m2 * 10 - 4} width={40} height={m2 * 10} fill={PHYS_COLORS.force.fill} stroke={PHYS_COLORS.force.stroke} strokeWidth={1.5} />
        <text x={300 + d2 * 40} y={272 - m2 * 5 + 4} textAnchor="middle" fontSize={10} fontWeight="700" fill="#991B1B">{m2}kg</text>
      </motion.g>
      <text x={180} y={355} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">M₁ = {m1}×{d1} = {M1}</text>
      <text x={420} y={355} textAnchor="middle" fontSize={11} fontWeight="700" fill="#991B1B">M₂ = {m2}×{d2} = {M2}</text>
      {balanced && (
        <g>
          <rect x={245} y={75} width={110} height={28} rx={14} fill="#16A34A" />
          <text x={300} y={94} textAnchor="middle" fontSize={11} fontWeight="700" fill="#FFFFFF">EQUILIBRIUM ✓</text>
        </g>
      )}
    </>
  );
}

function renderCentripetalForce(_step, _data, _params, _currentStep) {
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Centripetal Force: F = mv²/r</text>
      <circle cx={300} cy={220} r={110} fill="none" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="4 4" />
      <circle cx={300} cy={220} r={5} fill="#1E293B" />
      <motion.g animate={{ rotate: 360 }} transition={{ duration: 4, repeat: Infinity, ease: 'linear' }} style={{ transformOrigin: '300px 220px', transformBox: 'fill-box' }}>
        <line x1={300} y1={220} x2={410} y2={220} stroke="#475569" strokeWidth={2} />
        <circle cx={410} cy={220} r={16} fill={PHYS_COLORS.velocity.fill} stroke={PHYS_COLORS.velocity.stroke} strokeWidth={2} />
        <Vec x1={410} y1={220} x2={350} y2={220} color="#EF4444" width={2.5} label="F" />
        <Vec x1={410} y1={220} x2={410} y2={170} color="#3B82F6" width={2} label="v" />
      </motion.g>
      <text x="300" y={365} textAnchor="middle" fontSize={11} fill="#64748B">Force points toward centre. Velocity is tangent. r = radius, v = speed.</text>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CH 5 — Work, Energy, Power
// ─────────────────────────────────────────────────────────────────────────────

function renderWorkDone(_step, _data, paramValues, _currentStep) {
  const F = getParam(paramValues, 'F', 20);
  const theta = getParam(paramValues, 'theta', 30);
  const d = getParam(paramValues, 'd', 4);
  const rad = (theta * Math.PI) / 180;
  const W = F * Math.cos(rad) * d;
  const Fx = F * Math.cos(rad);
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">W = F·d·cos θ = {F} × {d} × cos({theta}°) = {W.toFixed(1)} J</text>
      <Ground y={300} />
      <rect x={140} y={252} width={48} height={48} rx={5} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
      {/* Applied force at angle */}
      <Vec x1={188} y1={276} x2={188 + F * 3 * Math.cos(-rad)} y2={276 + F * 3 * Math.sin(-rad)} color="#EF4444" width={3} label={`F=${F}N`} />
      {/* Horizontal component */}
      <Vec x1={188} y1={276} x2={188 + Fx * 3} y2={276} color="#3B82F6" width={2.5} dash="4 4" label={`F·cos θ`} />
      {/* Distance */}
      <line x1={188} y1={320} x2={188 + d * 30} y2={320} stroke="#475569" strokeWidth={2} markerEnd="url(#phys-arrow-purple)" />
      <text x={188 + d * 15} y={335} textAnchor="middle" fontSize={11} fontWeight="700" fill="#475569">d = {d} m</text>
      <text x="300" y={370} textAnchor="middle" fontSize={11} fill="#64748B">θ = 0 → max work · θ = 90° → no work done.</text>
    </>
  );
}

function renderKineticEnergy(_step, _data, paramValues, _currentStep) {
  const m = getParam(paramValues, 'm', 4);
  const v = getParam(paramValues, 'v', 6);
  const KE = 0.5 * m * v * v;
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">KE = ½mv² = ½·{m}·{v}² = {KE.toFixed(0)} J</text>
      <Ground y={300} />
      <motion.g animate={{ x: [0, 300, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}>
        <rect x={100} y={252} width={48} height={48} rx={5} fill={PHYS_COLORS.velocity.fill} stroke={PHYS_COLORS.velocity.stroke} strokeWidth={2} />
        <text x={124} y={282} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">{m}kg</text>
        <Vec x1={150} y1={276} x2={150 + v * 6} y2={276} color="#3B82F6" width={3} label={`v=${v}`} />
      </motion.g>
      <Bar x={500} y={120} w={50} h={180} fill={PHYS_COLORS.energy.fill} value={Math.min(1, KE / 250)} label={`${KE.toFixed(0)} J`} />
      <text x={525} y={110} textAnchor="middle" fontSize={10} fontWeight="700" fill="#475569">KE</text>
    </>
  );
}

function renderPotentialEnergy(_step, _data, paramValues, _currentStep) {
  const m = getParam(paramValues, 'm', 4);
  const h = getParam(paramValues, 'h', 5);
  const g = 9.8;
  const PE = m * g * h;
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">PE = mgh = {m}·9.8·{h} = {PE.toFixed(1)} J</text>
      <Ground y={340} />
      {/* Reference height bar */}
      <line x1={80} y1={340} x2={80} y2={340 - h * 30} stroke="#94A3B8" strokeWidth={2} strokeDasharray="4 4" />
      <text x={68} y={340 - h * 15} fontSize={10} fontWeight="700" fill="#475569">h={h}m</text>
      {/* Object lifted */}
      <motion.g animate={{ y: -h * 30 }} transition={{ duration: 1, ease: EASE }}>
        <rect x={106} y={292} width={48} height={48} rx={5} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
        <text x={130} y={322} textAnchor="middle" fontSize={11} fontWeight="700" fill="#374151">{m}kg</text>
      </motion.g>
      <Vec x1={130} y1={340 - h * 30 + 40} x2={130} y2={340 - h * 30 + 80} color="#EF4444" width={2} label="W=mg" />
      <Bar x={500} y={120} w={50} h={200} fill={PHYS_COLORS.energy.fill} value={Math.min(1, PE / 400)} label={`${PE.toFixed(0)} J`} />
      <text x={525} y={110} textAnchor="middle" fontSize={10} fontWeight="700" fill="#475569">PE</text>
    </>
  );
}

function renderKePeInterchange(_step, _data, _params, currentStep) {
  // Ball on a sine hill — position determined by step
  const phases = [0, 0.25, 0.5, 0.75, 1];
  const p = phases[Math.min(currentStep, 4)];
  // Curve from (60, 280) to (540, 280) with peak at (300, 100)
  const x = 60 + p * 480;
  const y = 280 - 180 * Math.sin(p * Math.PI);
  const PEval = Math.sin(p * Math.PI);
  const KEval = 1 - PEval;
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Conservation of Energy: KE + PE = constant</text>
      <path d="M 60 280 Q 300 -50, 540 280" fill="#F1F5F9" stroke="#94A3B8" strokeWidth={2} />
      <motion.circle animate={{ cx: x, cy: y }} transition={{ duration: 0.8, ease: EASE }} r={14} fill={PHYS_COLORS.velocity.fill} stroke={PHYS_COLORS.velocity.stroke} strokeWidth={2} />
      <Bar x={40} y={120} w={30} h={150} fill={PHYS_COLORS.energy.fill} value={KEval} label="KE" />
      <Bar x={530} y={120} w={30} h={150} fill="#A78BFA" value={PEval} label="PE" />
      <text x="300" y={370} textAnchor="middle" fontSize={11} fill="#64748B">At bottom → all KE. At top → all PE. In between → mix. Total stays constant.</text>
    </>
  );
}

function renderPowerCalculation(_step, _data, paramValues, currentStep) {
  const t1 = currentStep >= 1 ? 4 : 10;
  const t2 = currentStep >= 1 ? 2 : 5;
  const W = 100;
  const P1 = W / t1;
  const P2 = W / t2;
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Power = Work ÷ Time</text>
      {/* Left worker */}
      <g>
        <text x={150} y={80} textAnchor="middle" fontSize={11} fontWeight="700" fill="#475569">Slow worker</text>
        <circle cx={150} cy={140} r={20} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
        <Bar x={130} y={200} w={40} h={120} fill="#3B82F6" value={1} label="W=100J" />
        <text x={150} y={355} textAnchor="middle" fontSize={11} fontWeight="700" fill="#475569">t = {t1}s · P = {P1} W</text>
      </g>
      {/* Right worker */}
      <g>
        <text x={450} y={80} textAnchor="middle" fontSize={11} fontWeight="700" fill="#475569">Fast worker</text>
        <circle cx={450} cy={140} r={20} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
        <Bar x={430} y={200} w={40} h={120} fill="#16A34A" value={1} label="W=100J" />
        <text x={450} y={355} textAnchor="middle" fontSize={11} fontWeight="700" fill="#15803D">t = {t2}s · P = {P2} W</text>
      </g>
      {currentStep >= 2 && (
        <text x="300" y={380} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">Same work, less time → more power.</text>
      )}
    </>
  );
}

function renderSimpleMachines(_step, _data, paramValues, currentStep) {
  const load = getParam(paramValues, 'load', 100);
  const effort = getParam(paramValues, 'effort', 25);
  const MA = (load / effort).toFixed(1);
  const machines = ['Lever (1st class)', 'Single fixed pulley', 'Inclined plane', `MA = Load/Effort = ${MA}`];
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">{machines[Math.min(currentStep, 3)]}</text>
      {/* Lever */}
      {currentStep === 0 && (
        <>
          <polygon points="290,290 310,290 300,260" fill={PHYS_COLORS.ground} />
          <rect x={100} y={252} width={400} height={16} rx={4} fill="#D1D5DB" stroke="#6B7280" strokeWidth={1.5} />
          <rect x={110} y={232} width={40} height={20} fill={PHYS_COLORS.force.fill} stroke={PHYS_COLORS.force.stroke} />
          <text x={130} y={246} textAnchor="middle" fontSize={9} fontWeight="700" fill="#991B1B">load</text>
          <Vec x1={470} y1={232} x2={470} y2={282} color="#3B82F6" width={3} label="effort" />
        </>
      )}
      {/* Pulley */}
      {currentStep === 1 && (
        <>
          <circle cx={300} cy={150} r={40} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
          <circle cx={300} cy={150} r={5} fill="#1E293B" />
          <line x1={260} y1={150} x2={260} y2={290} stroke="#475569" strokeWidth={2} />
          <line x1={340} y1={150} x2={340} y2={290} stroke="#475569" strokeWidth={2} />
          <rect x={240} y={290} width={40} height={30} fill={PHYS_COLORS.force.fill} stroke={PHYS_COLORS.force.stroke} />
          <Vec x1={340} y1={290} x2={340} y2={340} color="#3B82F6" width={3} label="effort" />
          <text x={260} y={335} fontSize={9} fontWeight="700" fill="#991B1B">load</text>
        </>
      )}
      {/* Inclined plane */}
      {currentStep === 2 && (
        <>
          <polygon points="100,300 500,300 500,150" fill="#F1F5F9" stroke="#475569" strokeWidth={2} />
          <rect x={420} y={170} width={40} height={30} rx={3} fill={PHYS_COLORS.force.fill} stroke={PHYS_COLORS.force.stroke} transform="rotate(-21 440 185)" />
          <Vec x1={420} y1={170} x2={350} y2={210} color="#3B82F6" width={2.5} label="effort" />
          <Vec x1={460} y1={150} x2={460} y2={210} color="#EF4444" width={2} label="weight" />
        </>
      )}
      {currentStep >= 3 && (
        <>
          <Bar x={130} y={150} w={50} h={150} fill="#3B82F6" value={Math.min(1, effort / 100)} label={`Effort ${effort}N`} />
          <Bar x={420} y={150} w={50} h={150} fill="#EF4444" value={Math.min(1, load / 150)} label={`Load ${load}N`} />
          <text x="300" y={250} textAnchor="middle" fontSize={22} fontWeight="700" fill="#1E40AF">MA = {MA}</text>
        </>
      )}
      <text x="300" y={370} textAnchor="middle" fontSize={11} fill="#64748B">Machines change force × distance — total work stays same (ideal).</text>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CH 6 — Mechanical Properties of Matter
// ─────────────────────────────────────────────────────────────────────────────

function renderElasticityPlasticity(_step, _data, _params, currentStep) {
  // Stress-strain curve drawn live
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Stress-Strain — Elastic vs Plastic</text>
      <Axes ox={80} oy={320} w={460} h={240} xLabel="strain" yLabel="stress" />
      {/* Elastic linear */}
      <motion.line x1={80} y1={320} x2={250} y2={150} stroke="#3B82F6" strokeWidth={3} initial={{ pathLength: 0 }} animate={{ pathLength: currentStep >= 0 ? 1 : 0 }} transition={{ duration: 0.8 }} />
      {/* Plastic curve */}
      {currentStep >= 1 && <motion.path d="M 250 150 Q 320 130, 400 150 L 470 200" stroke="#F59E0B" strokeWidth={3} fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />}
      {/* Fracture marker */}
      {currentStep >= 2 && (
        <>
          <circle cx={470} cy={200} r={6} fill="#EF4444" />
          <text x={470} y={186} textAnchor="middle" fontSize={10} fontWeight="700" fill="#991B1B">fracture</text>
        </>
      )}
      {/* Elastic limit marker */}
      <line x1={250} y1={150} x2={250} y2={320} stroke="#7C3AED" strokeWidth={1.5} strokeDasharray="3 3" />
      <text x={250} y={140} textAnchor="middle" fontSize={10} fontWeight="700" fill="#7C3AED">elastic limit</text>
      <text x={150} y={250} fontSize={10} fontWeight="700" fill="#3B82F6">Elastic</text>
      <text x={330} y={130} fontSize={10} fontWeight="700" fill="#F59E0B">Plastic</text>
    </>
  );
}

function renderHookesLaw(_step, _data, paramValues, _currentStep) {
  const mass = getParam(paramValues, 'mass', 200);
  const k = 5;
  const x = mass / 100;
  const stretch = Math.min(80, x * 18);
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Hooke's Law: F = kx · k = {k} N/cm</text>
      {/* Mount */}
      <rect x={140} y={70} width={120} height={14} fill="#94A3B8" />
      <SpringPath x1={200} y1={84} x2={200} y2={170 + stretch} coils={8} amplitude={12} />
      {/* Weight */}
      <rect x={170} y={170 + stretch} width={60} height={40} rx={4} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
      <text x={200} y={196 + stretch} textAnchor="middle" fontSize={11} fontWeight="700" fill="#374151">{mass}g</text>
      {/* Graph */}
      <g transform="translate(330 100)">
        <rect x={0} y={0} width={220} height={200} rx={6} fill="#F9FAFB" stroke="#E5E7EB" />
        <line x1={20} y1={180} x2={210} y2={180} stroke="#475569" strokeWidth={1} />
        <line x1={20} y1={180} x2={20} y2={20} stroke="#475569" strokeWidth={1} />
        <text x={120} y={196} fontSize={9} fontWeight="700" fill="#475569" textAnchor="middle">extension x</text>
        <text x={10} y={100} fontSize={9} fontWeight="700" fill="#475569" textAnchor="end" transform="rotate(-90 10 100)">force F</text>
        {/* Linear */}
        <line x1={20} y1={180} x2={150} y2={50} stroke="#3B82F6" strokeWidth={2.5} />
        {/* Beyond elastic limit */}
        <path d="M 150 50 Q 180 30, 200 28" stroke="#F59E0B" strokeWidth={2.5} fill="none" />
        <line x1={150} y1={180} x2={150} y2={50} stroke="#7C3AED" strokeWidth={1} strokeDasharray="3 3" />
        <text x={150} y={42} textAnchor="middle" fontSize={9} fontWeight="700" fill="#7C3AED">elastic limit</text>
        {/* Current point */}
        <circle cx={20 + x * 26} cy={180 - x * 26} r={4} fill="#EF4444" />
      </g>
    </>
  );
}

function renderDensityMeasurement(_step, _data, _params, currentStep) {
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Density ρ = m / V</text>
      {/* Balance */}
      <g>
        <text x={150} y={80} textAnchor="middle" fontSize={11} fontWeight="700" fill="#475569">Step 1: Measure mass</text>
        <line x1={100} y1={150} x2={200} y2={150} stroke="#475569" strokeWidth={3} />
        <rect x={132} y={130} width={36} height={20} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
        <text x={150} y={146} textAnchor="middle" fontSize={10} fontWeight="700" fill="#374151">m</text>
        <line x1={150} y1={150} x2={150} y2={220} stroke="#475569" strokeWidth={1.5} />
        <rect x={120} y={220} width={60} height={20} fill="#F1F5F9" stroke="#475569" strokeWidth={1.5} />
        <text x={150} y={262} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">m = 200 g</text>
      </g>
      {/* Displacement cylinder */}
      <g>
        <text x={420} y={80} textAnchor="middle" fontSize={11} fontWeight="700" fill="#475569">Step 2: Measure volume by displacement</text>
        <rect x={370} y={130} width={100} height={160} fill="none" stroke="#475569" strokeWidth={2} />
        <rect x={370} y={currentStep >= 1 ? 200 : 220} width={100} height={currentStep >= 1 ? 90 : 70} fill="#BFDBFE" />
        <line x1={370} y1={200} x2={380} y2={200} stroke="#475569" />
        <text x={388} y={204} fontSize={9} fill="#475569">100ml</text>
        <line x1={370} y1={220} x2={380} y2={220} stroke="#475569" />
        <text x={388} y={224} fontSize={9} fill="#475569">80ml</text>
        {currentStep >= 1 && <rect x={400} y={230} width={40} height={50} rx={2} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={1.5} />}
        <text x={420} y={310} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">V = 20 cm³</text>
      </g>
      {currentStep >= 2 && (
        <text x="300" y={355} textAnchor="middle" fontSize={12} fontWeight="700" fill="#16A34A">ρ = 200 / 20 = 10 g/cm³</text>
      )}
    </>
  );
}

function renderPressureSolids(_step, _data, _params, currentStep) {
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Pressure = Force / Area</text>
      <Ground y={300} hatch={false} />
      <rect x={50} y={300} width={550} height={20} fill="#FDE68A" stroke="#F59E0B" strokeWidth={1.5} />
      {/* Wide-base block */}
      <rect x={100} y={240} width={140} height={60} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
      <text x={170} y={275} textAnchor="middle" fontSize={11} fontWeight="700" fill="#374151">50N · A=large</text>
      {/* Narrow block */}
      <rect x={400} y={240} width={40} height={60} fill={PHYS_COLORS.mass.fill} stroke={PHYS_COLORS.mass.stroke} strokeWidth={2} />
      <text x={420} y={275} textAnchor="middle" fontSize={11} fontWeight="700" fill="#374151">50N · A=small</text>
      {/* Depression on sand */}
      {currentStep >= 1 && (
        <>
          <path d="M 100 320 Q 170 326, 240 320" stroke="#92400E" strokeWidth={2} fill="none" />
          <path d="M 400 320 Q 420 340, 440 320" stroke="#92400E" strokeWidth={2} fill="none" />
        </>
      )}
      <text x={170} y={355} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">Low pressure</text>
      <text x={420} y={355} textAnchor="middle" fontSize={11} fontWeight="700" fill="#991B1B">High pressure</text>
      <text x="300" y={380} textAnchor="middle" fontSize={11} fill="#64748B">Same force, smaller area → greater pressure → deeper depression.</text>
    </>
  );
}

function renderPressureDepth(_step, _data, paramValues, _currentStep) {
  const rho = getParam(paramValues, 'rho', 1000);
  const h = getParam(paramValues, 'h', 4);
  const g = 9.8;
  const P = rho * g * h;
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">P = ρgh = {rho}·9.8·{h} = {(P / 1000).toFixed(1)} kPa</text>
      <rect x={180} y={90} width={240} height={250} fill="none" stroke="#475569" strokeWidth={2.5} />
      <rect x={182} y={92} width={236} height={246} fill="#BFDBFE" opacity={0.7} />
      {/* Pressure arrows at depths */}
      {[1, 2, 3, 4].map((depth, i) => {
        const yPos = 92 + depth * 60;
        const len = depth * 14;
        return (
          <g key={depth}>
            <Vec x1={180 - len} y1={yPos} x2={180} y2={yPos} color="#1E40AF" width={2} />
            <Vec x1={420 + len} y1={yPos} x2={420} y2={yPos} color="#1E40AF" width={2} />
            <text x={130 - len} y={yPos + 4} fontSize={9} fontWeight="700" fill="#1E40AF" textAnchor="end">{depth}m</text>
          </g>
        );
      })}
      <text x="300" y={370} textAnchor="middle" fontSize={11} fill="#64748B">Pressure grows linearly with depth. Atmospheric pressure adds at the surface.</text>
    </>
  );
}

function renderAtmosphericPressure(_step, _data, paramValues, currentStep) {
  const altitude = getParam(paramValues, 'altitude', 0);
  // Approximate pressure with altitude
  const P = 76 * Math.exp(-altitude / 8.4);
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Atmospheric Pressure — Mercury Barometer</text>
      {/* Reservoir */}
      <ellipse cx={250} cy={320} rx={70} ry={16} fill="#94A3B8" />
      <rect x={180} y={300} width={140} height={20} fill="#9CA3AF" />
      <path d="M 230 300 L 270 300 L 270 90 L 290 90 L 290 100 L 290 80 L 270 80 L 270 80 Z" fill="none" stroke="#475569" strokeWidth={1.5} />
      {/* Tube */}
      <rect x={236} y={100 - altitude} width={24} height={200} fill="#475569" stroke="#1E293B" strokeWidth={1.5} />
      {/* Mercury column height */}
      <motion.rect animate={{ y: 300 - P * 2.5, height: P * 2.5 }} transition={{ duration: 0.6 }} x={236} width={24} fill="#7C3AED" />
      {/* Scale */}
      <line x1={270} y1={100} x2={280} y2={100} stroke="#475569" />
      <text x={284} y={104} fontSize={9} fill="#475569">76 cm</text>
      <line x1={270} y1={300} x2={280} y2={300} stroke="#475569" />
      <text x={284} y={304} fontSize={9} fill="#475569">0</text>
      <text x={420} y={150} fontSize={13} fontWeight="700" fill="#1E40AF">Altitude:</text>
      <text x={420} y={175} fontSize={20} fontWeight="700" fill="#1E293B">{altitude} km</text>
      <text x={420} y={220} fontSize={13} fontWeight="700" fill="#1E40AF">Pressure:</text>
      <text x={420} y={245} fontSize={20} fontWeight="700" fill="#1E293B">{P.toFixed(1)} cmHg</text>
      <text x="300" y={375} textAnchor="middle" fontSize={11} fill="#64748B">Standard atmosphere = 76 cmHg ≈ 101 kPa at sea level. Drops with altitude.</text>
    </>
  );
}

function renderPascalsLaw(_step, _data, paramValues, _currentStep) {
  const F1 = getParam(paramValues, 'F1', 10);
  const A1 = getParam(paramValues, 'A1', 1);
  const A2 = getParam(paramValues, 'A2', 5);
  const F2 = (F1 * A2) / A1;
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Pascal's Law: F₁/A₁ = F₂/A₂</text>
      {/* Hydraulic system */}
      <rect x={100} y={200} width={40} height={120} fill="#475569" />
      <rect x={140} y={260} width={320} height={60} fill="#475569" />
      <rect x={460} y={140} width={90} height={180} fill="#475569" />
      {/* Fluid */}
      <rect x={108} y={210} width={24} height={100} fill="#BFDBFE" />
      <rect x={140} y={266} width={320} height={48} fill="#BFDBFE" />
      <rect x={468} y={150} width={74} height={160} fill="#BFDBFE" />
      {/* Pistons */}
      <rect x={104} y={205} width={32} height={10} fill="#7C3AED" />
      <rect x={464} y={145} width={82} height={10} fill="#7C3AED" />
      {/* Forces */}
      <Vec x1={120} y1={180} x2={120} y2={205} color="#EF4444" width={3} label={`F₁=${F1}N`} />
      <Vec x1={505} y1={110} x2={505} y2={145} color="#3B82F6" width={3} label={`F₂=${F2.toFixed(0)}N`} />
      <text x={120} y={350} textAnchor="middle" fontSize={10} fontWeight="700" fill="#475569">A₁ = {A1}</text>
      <text x={505} y={350} textAnchor="middle" fontSize={10} fontWeight="700" fill="#475569">A₂ = {A2}</text>
      <text x="300" y={375} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">Small force on small piston → large force on large piston.</text>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CH 7 — Thermal Properties
// ─────────────────────────────────────────────────────────────────────────────

function renderKineticMolecularTheory(_step, _data, _params, currentStep) {
  const labels = ['Solid', 'Liquid', 'Gas'];
  const positions = [[80, 200], [260, 200], [440, 200]];
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Kinetic Molecular Theory — Three states</text>
      {positions.map((p, i) => {
        const active = currentStep === i || currentStep >= 3;
        return (
          <g key={i}>
            <rect x={p[0]} y={p[1] - 60} width={120} height={140} rx={10} fill={active ? '#EFF6FF' : '#F9FAFB'} stroke={active ? '#3B82F6' : '#CBD5E1'} strokeWidth={2} />
            <text x={p[0] + 60} y={p[1] - 38} textAnchor="middle" fontSize={12} fontWeight="700" fill="#1E293B">{labels[i]}</text>
            {/* Particles */}
            {Array.from({ length: i === 0 ? 9 : i === 1 ? 7 : 5 }).map((_, j) => {
              const cols = i === 0 ? 3 : i === 1 ? 3 : 3;
              const row = Math.floor(j / cols);
              const col = j % cols;
              const baseX = p[0] + 25 + col * 30;
              const baseY = p[1] - 10 + row * 24;
              return (
                <motion.circle
                  key={j}
                  cx={baseX}
                  cy={baseY}
                  r={i === 0 ? 8 : i === 1 ? 9 : 10}
                  fill={PHYS_COLORS.velocity.fill}
                  stroke={PHYS_COLORS.velocity.stroke}
                  strokeWidth={1.5}
                  animate={i === 0 ? { x: [-2, 2, -2], y: [-2, 2, -2] } : i === 1 ? { x: [-8, 8, -8], y: [-6, 6, -6] } : { x: [-20, 20, -20], y: [-12, 12, -12] }}
                  transition={{ duration: i === 0 ? 1.5 : i === 1 ? 1.2 : 0.8, repeat: Infinity, repeatType: 'reverse', delay: j * 0.05 }}
                />
              );
            })}
          </g>
        );
      })}
      <text x="300" y={345} textAnchor="middle" fontSize={11} fill="#64748B">
        {currentStep === 0 ? 'Solid: tight lattice, low energy, vibrates in place' :
         currentStep === 1 ? 'Liquid: loosely packed, slides past neighbours' :
         currentStep === 2 ? 'Gas: free, fast, fills any container' :
         'Heating adds kinetic energy → state changes.'}
      </text>
    </>
  );
}

function renderTemperatureHeatEnergy(_step, _data, _params, currentStep) {
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Temperature, Heat & Internal Energy</text>
      <g>
        <text x={150} y={90} textAnchor="middle" fontSize={11} fontWeight="700" fill="#991B1B">Hot object</text>
        <rect x={90} y={110} width={120} height={120} rx={10} fill="#FECACA" stroke="#EF4444" strokeWidth={2} />
        <Bar x={130} y={130} w={40} h={80} fill="#EF4444" value={currentStep === 0 ? 0.95 : currentStep >= 1 ? 0.55 : 0.95} label="" />
      </g>
      <g>
        <text x={450} y={90} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">Cold object</text>
        <rect x={390} y={110} width={120} height={120} rx={10} fill="#BFDBFE" stroke="#3B82F6" strokeWidth={2} />
        <Bar x={430} y={130} w={40} h={80} fill="#3B82F6" value={currentStep === 0 ? 0.15 : currentStep >= 1 ? 0.55 : 0.15} label="" />
      </g>
      {currentStep >= 1 && <Vec x1={220} y1={170} x2={380} y2={170} color="#F59E0B" width={3} label="heat flow" />}
      <text x="300" y={290} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">Heat flows from hot to cold until thermal equilibrium.</text>
      <text x="300" y={350} textAnchor="middle" fontSize={11} fill="#64748B">Temperature = average KE per particle. Internal energy = total KE + PE.</text>
    </>
  );
}

function renderThermometricProperty(_step, _data, _params, currentStep) {
  const temp = currentStep * 30 + 20;
  const colHeight = Math.min(200, (temp - 10) * 1.6);
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Thermometric Property — Mercury expands with T</text>
      {/* Bulb */}
      <circle cx={200} cy={320} r={26} fill="#7C3AED" />
      {/* Capillary */}
      <rect x={194} y={120} width={12} height={200} fill="#F3F4F6" stroke="#475569" strokeWidth={1.5} />
      <motion.rect animate={{ y: 320 - colHeight, height: colHeight }} transition={{ duration: 0.6, ease: EASE }} x={194} width={12} fill="#7C3AED" />
      {/* Scale */}
      {[0, 25, 50, 75, 100].map((t, i) => (
        <g key={i}>
          <line x1={206} y1={320 - t * 2} x2={216} y2={320 - t * 2} stroke="#475569" />
          <text x={222} y={324 - t * 2} fontSize={9} fill="#475569">{t}°C</text>
        </g>
      ))}
      <text x={400} y={150} fontSize={13} fontWeight="700" fill="#1E40AF">Temperature: {temp}°C</text>
      <text x={400} y={200} fontSize={11} fill="#475569">Other thermometric properties:</text>
      <text x={400} y={222} fontSize={10} fill="#64748B">• Resistance (Pt, thermistor)</text>
      <text x={400} y={240} fontSize={10} fill="#64748B">• EMF (thermocouple)</text>
      <text x={400} y={258} fontSize={10} fill="#64748B">• Gas pressure (constant V)</text>
    </>
  );
}

function renderTemperatureScales(_step, _data, paramValues, _currentStep) {
  const C = getParam(paramValues, 'C', 25);
  const F = C * 9 / 5 + 32;
  const K = C + 273.15;
  const scales = [
    { name: 'Celsius', unit: '°C', val: C, freeze: 0, boil: 100, color: '#3B82F6' },
    { name: 'Fahrenheit', unit: '°F', val: F, freeze: 32, boil: 212, color: '#F59E0B' },
    { name: 'Kelvin', unit: 'K', val: K, freeze: 273, boil: 373, color: '#7C3AED' },
  ];
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Temperature Scales — Set C, see F and K</text>
      {scales.map((s, i) => {
        const x = 130 + i * 170;
        const normVal = (s.val - s.freeze) / (s.boil - s.freeze);
        const colH = Math.min(180, Math.max(10, normVal * 180));
        return (
          <g key={i}>
            <text x={x} y={90} textAnchor="middle" fontSize={11} fontWeight="700" fill="#475569">{s.name}</text>
            <rect x={x - 16} y={120} width={32} height={200} fill="#F3F4F6" stroke="#475569" strokeWidth={1.5} />
            <motion.rect animate={{ y: 320 - colH, height: colH }} transition={{ duration: 0.4 }} x={x - 14} width={28} fill={s.color} />
            <text x={x} y={355} textAnchor="middle" fontSize={14} fontWeight="700" fill={s.color}>{s.val.toFixed(1)}{s.unit}</text>
          </g>
        );
      })}
      <text x="300" y={385} textAnchor="middle" fontSize={11} fill="#64748B">0°C = 32°F = 273K  ·  100°C = 212°F = 373K  ·  −273°C = absolute zero</text>
    </>
  );
}

function renderThermometerSensitivity(_step, _data, _params, currentStep) {
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Sensitivity — narrow capillary rises more per °C</text>
      {/* Narrow */}
      <g>
        <text x={170} y={90} textAnchor="middle" fontSize={11} fontWeight="700" fill="#16A34A">Sensitive (narrow)</text>
        <circle cx={170} cy={320} r={20} fill="#7C3AED" />
        <rect x={166} y={130} width={8} height={190} fill="#F3F4F6" stroke="#475569" strokeWidth={1.5} />
        <motion.rect animate={{ height: currentStep >= 1 ? 140 : 80 }} transition={{ duration: 0.6 }} x={166} y={currentStep >= 1 ? 180 : 240} width={8} fill="#7C3AED" />
      </g>
      {/* Wide */}
      <g>
        <text x={430} y={90} textAnchor="middle" fontSize={11} fontWeight="700" fill="#991B1B">Less sensitive (wide)</text>
        <circle cx={430} cy={320} r={20} fill="#7C3AED" />
        <rect x={420} y={130} width={20} height={190} fill="#F3F4F6" stroke="#475569" strokeWidth={1.5} />
        <motion.rect animate={{ height: currentStep >= 1 ? 60 : 30 }} transition={{ duration: 0.6 }} x={420} y={currentStep >= 1 ? 260 : 290} width={20} fill="#7C3AED" />
      </g>
      <text x="300" y={370} textAnchor="middle" fontSize={11} fill="#64748B">Same ΔT — narrow bore = larger column rise = more sensitive.</text>
    </>
  );
}

function renderLiquidInGlassThermometer(_step, _data, _params, currentStep) {
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">Liquid-in-Glass Thermometer — Structure</text>
      {/* Body */}
      <circle cx={300} cy={330} r={26} fill="#7C3AED" stroke="#5B21B6" strokeWidth={1.5} />
      <rect x={290} y={90} width={20} height={240} fill="#F3F4F6" stroke="#475569" strokeWidth={2} />
      <rect x={294} y={210} width={12} height={120} fill="#7C3AED" />
      {/* Scale ticks */}
      {[0, 25, 50, 75, 100].map((t) => (
        <g key={t}>
          <line x1={310} y1={330 - t * 2} x2={320} y2={330 - t * 2} stroke="#475569" />
          <text x={326} y={334 - t * 2} fontSize={9} fill="#475569">{t}</text>
        </g>
      ))}
      {/* Annotations */}
      {[
        { tx: 200, ty: 330, lx: 110, ly: 330, label: 'Bulb (mercury reservoir)' },
        { tx: 290, ty: 200, lx: 110, ly: 200, label: 'Capillary tube (narrow)' },
        { tx: 320, ty: 130, lx: 460, ly: 130, label: 'Scale (calibrated)' },
        { tx: 290, ty: 90,  lx: 460, ly: 90,  label: 'Stem (glass)' },
      ].map((a, i) => {
        const active = i === currentStep || currentStep >= 4;
        return (
          <g key={i}>
            <line x1={a.tx} y1={a.ty} x2={a.lx} y2={a.ly} stroke={active ? '#EF4444' : '#94A3B8'} strokeWidth={active ? 2 : 1} strokeDasharray="3 3" />
            <rect x={a.lx - 70} y={a.ly - 12} width={140} height={24} rx={6} fill={active ? '#FEE2E2' : '#F8FAFC'} stroke={active ? '#EF4444' : '#CBD5E1'} strokeWidth={1.5} />
            <text x={a.lx} y={a.ly + 4} textAnchor="middle" fontSize={10} fontWeight="700" fill="#1E293B">{a.label}</text>
          </g>
        );
      })}
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CH 8 — Magnetism
// ─────────────────────────────────────────────────────────────────────────────

function renderMagneticFieldLines(_step, _data, _params, currentStep) {
  // Single bar magnet at (300, 200), 120x40. Step 3 flips polarity.
  const flipped = currentStep >= 3;
  const showFull = currentStep >= 1;
  const showDensity = currentStep === 2;

  const label =
    currentStep === 0 ? 'Field lines emerge from North pole' :
    currentStep === 1 ? 'Lines curve and enter South pole' :
    currentStep === 2 ? 'Field strongest near the poles' :
    'Reverse magnet → field reverses';

  // Magnet body geometry (120w x 40h centered on (300, 220))
  const magnetX = 240;
  const magnetY = 200;
  const magnetW = 120;
  const magnetH = 40;
  const cx = magnetX + magnetW / 2; // 300
  const cy = magnetY + magnetH / 2; // 220

  // Left half = S (red) when not flipped; right half = N (blue) when not flipped.
  const leftFill = flipped ? '#3B82F6' : '#EF4444';
  const rightFill = flipped ? '#EF4444' : '#3B82F6';
  const leftLabel = flipped ? 'N' : 'S';
  const rightLabel = flipped ? 'S' : 'N';

  // Field line set: 4 top + 4 bottom (mirrored), with increasing radius.
  // Each top line goes from N pole (right side, x=360, y=220) curving up
  // and re-entering S pole (left side, x=240, y=220).
  // For flipped polarity, direction reverses (arrow points the other way).
  const lines = [1, 2, 3, 4].map((idx) => {
    const r = 22 + idx * 28;
    const topY = cy - r;
    return { idx, r, topY };
  });

  const lineTransition = { duration: 1.2, ease: [0.22, 1, 0.36, 1] };

  return (
    <>
      <text x={300} y={32} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">
        {label}
      </text>

      {/* Subtle dotted axis */}
      <line x1={60} y1={cy} x2={540} y2={cy} stroke="#E2E8F0" strokeWidth={1} strokeDasharray="2 4" />

      {/* Top field lines */}
      {lines.map(({ idx, r }) => {
        const cp1x = flipped ? 240 - r * 0.4 : 360 + r * 0.4;
        const cp2x = flipped ? 360 + r * 0.4 : 240 - r * 0.4;
        const startX = flipped ? 240 : 360;
        const endX = flipped ? 360 : 240;
        const arcY = cy - r;
        const d = `M ${startX} ${cy} C ${cp1x} ${arcY}, ${cp2x} ${arcY}, ${endX} ${cy}`;
        return (
          <motion.path
            key={`t-${idx}-${flipped ? 'r' : 'f'}`}
            d={d}
            fill="none"
            stroke="#818CF8"
            strokeWidth={showDensity && idx === 1 ? 2.4 : 1.5}
            opacity={0.7}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={
              showFull
                ? { pathLength: 1, opacity: 0.75 }
                : { pathLength: 0.55, opacity: 0.6 }
            }
            transition={{ ...lineTransition, delay: (idx - 1) * 0.15 }}
            markerEnd="url(#phys-arrow-indigo)"
          />
        );
      })}

      {/* Bottom field lines (mirrored) */}
      {lines.map(({ idx, r }) => {
        const cp1x = flipped ? 240 - r * 0.4 : 360 + r * 0.4;
        const cp2x = flipped ? 360 + r * 0.4 : 240 - r * 0.4;
        const startX = flipped ? 240 : 360;
        const endX = flipped ? 360 : 240;
        const arcY = cy + r;
        const d = `M ${startX} ${cy} C ${cp1x} ${arcY}, ${cp2x} ${arcY}, ${endX} ${cy}`;
        return (
          <motion.path
            key={`b-${idx}-${flipped ? 'r' : 'f'}`}
            d={d}
            fill="none"
            stroke="#818CF8"
            strokeWidth={showDensity && idx === 1 ? 2.4 : 1.5}
            opacity={0.7}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={
              showFull
                ? { pathLength: 1, opacity: 0.75 }
                : { pathLength: 0.55, opacity: 0.6 }
            }
            transition={{ ...lineTransition, delay: (idx - 1) * 0.15 + 0.08 }}
            markerEnd="url(#phys-arrow-indigo)"
          />
        );
      })}

      {/* Density highlight near poles */}
      {showDensity && (
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <circle cx={magnetX} cy={cy} r={22} fill="none" stroke="#EF4444" strokeWidth={1.2} strokeDasharray="3 3" opacity={0.7} />
          <circle cx={magnetX + magnetW} cy={cy} r={22} fill="none" stroke="#3B82F6" strokeWidth={1.2} strokeDasharray="3 3" opacity={0.7} />
        </motion.g>
      )}

      {/* Bar magnet with shadow + rounded corners */}
      <motion.g
        key={`magnet-${flipped ? 'r' : 'f'}`}
        initial={{ rotateY: 90, opacity: 0 }}
        animate={{ rotateY: 0, opacity: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
      >
        <rect
          x={magnetX}
          y={magnetY}
          width={magnetW}
          height={magnetH}
          rx={6}
          fill="#fff"
          filter="url(#phys-shadow)"
        />
        {/* Left half */}
        <path
          d={`M ${magnetX + 6} ${magnetY} L ${cx} ${magnetY} L ${cx} ${magnetY + magnetH} L ${magnetX + 6} ${magnetY + magnetH} Q ${magnetX} ${magnetY + magnetH}, ${magnetX} ${magnetY + magnetH - 6} L ${magnetX} ${magnetY + 6} Q ${magnetX} ${magnetY}, ${magnetX + 6} ${magnetY} Z`}
          fill={leftFill}
        />
        {/* Right half */}
        <path
          d={`M ${cx} ${magnetY} L ${magnetX + magnetW - 6} ${magnetY} Q ${magnetX + magnetW} ${magnetY}, ${magnetX + magnetW} ${magnetY + 6} L ${magnetX + magnetW} ${magnetY + magnetH - 6} Q ${magnetX + magnetW} ${magnetY + magnetH}, ${magnetX + magnetW - 6} ${magnetY + magnetH} L ${cx} ${magnetY + magnetH} Z`}
          fill={rightFill}
        />
        <line x1={cx} y1={magnetY} x2={cx} y2={magnetY + magnetH} stroke="#fff" strokeWidth={1.5} />
        <text x={magnetX + 30} y={cy + 5} textAnchor="middle" fontSize={16} fontWeight="800" fill="#fff">{leftLabel}</text>
        <text x={magnetX + magnetW - 30} y={cy + 5} textAnchor="middle" fontSize={16} fontWeight="800" fill="#fff">{rightLabel}</text>
      </motion.g>

      <text x={300} y={368} textAnchor="middle" fontSize={11} fill="#64748B">
        Field lines run N → S outside the magnet, S → N inside. They never cross.
      </text>
    </>
  );
}

function renderElectromagnet(_step, _data, paramValues, currentStep) {
  const turns = Math.max(1, Math.min(20, Math.round(getParam(paramValues, 'turns', 6))));
  const current = Math.max(0, Math.min(10, getParam(paramValues, 'I', 2)));
  const on = currentStep >= 1 && current > 0;

  // Live-tuned visuals from sliders
  const strokeW = on ? 1.2 + (current / 10) * 2.4 : 1.2;
  const lineOpacity = on ? 0.5 + (current / 10) * 0.5 : 0.4;
  // Field line count scales with turns (more turns = denser field)
  const lineCount = on ? Math.max(3, Math.min(9, Math.round(3 + turns / 3))) : 0;

  const coreLeft = 200;
  const coreRight = 400;
  const coreY = 200;
  const coreH = 40;
  const coreCY = coreY + coreH / 2;

  const transition = { duration: 1.2, ease: [0.22, 1, 0.36, 1] };

  return (
    <>
      <text x={300} y={32} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">
        Electromagnet — {on ? `Field ON (N=${turns} turns, I=${current.toFixed(1)} A)` : 'No current — no field'}
      </text>

      {/* Iron core (changes color when magnetised) */}
      <motion.rect
        x={coreLeft}
        y={coreY}
        width={coreRight - coreLeft}
        height={coreH}
        rx={4}
        animate={{
          fill: on ? '#BFDBFE' : PHYS_COLORS.mass.fill,
          stroke: on ? '#3B82F6' : PHYS_COLORS.mass.stroke,
        }}
        transition={transition}
        strokeWidth={2}
      />
      <text x={(coreLeft + coreRight) / 2} y={coreCY + 5} textAnchor="middle" fontSize={11} fontWeight="700" fill={on ? '#1E3A8A' : '#475569'}>
        iron core
      </text>

      {/* Solenoid coil loops with current-direction markers (dot = out, cross = in) */}
      {Array.from({ length: turns }).map((_, i) => {
        const cx = coreLeft + 15 + i * ((coreRight - coreLeft - 30) / Math.max(1, turns - 1 || 1));
        return (
          <g key={i}>
            <ellipse cx={cx} cy={coreCY} rx={9} ry={28} fill="none" stroke="#D97706" strokeWidth={2} />
            {/* Top: dot (current coming out toward viewer) */}
            {on && (
              <circle cx={cx} cy={coreCY - 28} r={2.2} fill="#92400E">
                <animate attributeName="opacity" values="0.4;1;0.4" dur="1.6s" begin={`${i * 0.1}s`} repeatCount="indefinite" />
              </circle>
            )}
            {/* Bottom: cross (current going into page) */}
            {on && (
              <g stroke="#92400E" strokeWidth={1.4}>
                <line x1={cx - 3} y1={coreCY + 25} x2={cx + 3} y2={coreCY + 31} />
                <line x1={cx + 3} y1={coreCY + 25} x2={cx - 3} y2={coreCY + 31} />
              </g>
            )}
          </g>
        );
      })}

      {/* Battery + wires */}
      <rect x={70} y={290} width={60} height={30} rx={4} fill="#FDE68A" stroke="#F59E0B" strokeWidth={1.5} />
      <text x={100} y={310} textAnchor="middle" fontSize={11} fontWeight="700" fill="#92400E">+ −</text>
      <line x1={100} y1={290} x2={100} y2={250} stroke="#475569" strokeWidth={2} />
      <line x1={100} y1={250} x2={coreLeft + 15} y2={250} stroke="#475569" strokeWidth={2} />
      <line x1={coreRight - 15} y1={250} x2={500} y2={250} stroke="#475569" strokeWidth={2} />
      <line x1={500} y1={250} x2={500} y2={290} stroke="#475569" strokeWidth={2} />
      <rect x={470} y={290} width={60} height={30} rx={4} fill={on ? '#A7F3D0' : '#FDE68A'} stroke={on ? '#059669' : '#F59E0B'} strokeWidth={1.5} />
      <text x={500} y={310} textAnchor="middle" fontSize={11} fontWeight="700" fill={on ? '#065F46' : '#92400E'}>
        {on ? 'closed' : 'switch'}
      </text>

      {/* Pole labels on iron core when energised */}
      {on && (
        <>
          <motion.text initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={transition} x={coreLeft - 14} y={coreCY + 5} textAnchor="middle" fontSize={14} fontWeight="800" fill="#EF4444">S</motion.text>
          <motion.text initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={transition} x={coreRight + 14} y={coreCY + 5} textAnchor="middle" fontSize={14} fontWeight="800" fill="#3B82F6">N</motion.text>
        </>
      )}

      {/* Field lines around the solenoid, density scales with turns, width with current */}
      {Array.from({ length: lineCount }).map((_, i) => {
        const offset = 12 + i * 16;
        const yArc = coreCY - offset;
        const yArcB = coreCY + offset;
        return (
          <g key={`fl-${i}`}>
            <motion.path
              d={`M ${coreRight} ${coreCY} C ${coreRight + 40} ${yArc}, ${coreLeft - 40} ${yArc}, ${coreLeft} ${coreCY}`}
              fill="none"
              stroke="#818CF8"
              strokeWidth={strokeW}
              opacity={lineOpacity}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ ...transition, delay: i * 0.1 }}
              markerEnd="url(#phys-arrow-indigo)"
            />
            <motion.path
              d={`M ${coreRight} ${coreCY} C ${coreRight + 40} ${yArcB}, ${coreLeft - 40} ${yArcB}, ${coreLeft} ${coreCY}`}
              fill="none"
              stroke="#818CF8"
              strokeWidth={strokeW}
              opacity={lineOpacity}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ ...transition, delay: i * 0.1 + 0.05 }}
              markerEnd="url(#phys-arrow-indigo)"
            />
          </g>
        );
      })}

      <text x={300} y={368} textAnchor="middle" fontSize={11} fontWeight="700" fill="#1E40AF">
        Field strength ∝ turns × current. Reverse current → reverse field.
      </text>
    </>
  );
}

function renderDomainTheory(_step, _data, _params, currentStep) {
  const aligned = currentStep >= 1;
  // 5x4 grid of domain arrows
  const cols = 6, rows = 4;
  const cellW = 50, cellH = 50;
  const ox = (600 - cols * cellW) / 2;
  const oy = 100;
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">
        {aligned ? 'Domains aligned → magnetised material' : 'Unmagnetised — random domain orientations'}
      </text>
      {/* Material box */}
      <rect x={ox - 6} y={oy - 6} width={cols * cellW + 12} height={rows * cellH + 12} rx={8} fill={aligned ? '#DDD6FE' : '#F3F4F6'} stroke="#475569" strokeWidth={2} />
      {Array.from({ length: cols * rows }).map((_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const cx = ox + c * cellW + cellW / 2;
        const cy = oy + r * cellH + cellH / 2;
        const randAngle = ((i * 137) % 360);
        return (
          <motion.g key={i} animate={{ rotate: aligned ? 0 : randAngle }} transition={{ duration: 0.7, ease: EASE }} style={{ transformOrigin: `${cx}px ${cy}px`, transformBox: 'fill-box' }}>
            <Vec x1={cx - 14} y1={cy} x2={cx + 14} y2={cy} color="#8B5CF6" width={2.5} />
          </motion.g>
        );
      })}
      <text x="300" y={365} textAnchor="middle" fontSize={11} fill="#64748B">External field aligns the tiny magnetic domains — net field becomes large.</text>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CH 9 — only `scientific_method` bespoke; rest use concept_flowchart/grid
// ─────────────────────────────────────────────────────────────────────────────

function renderScientificMethod(_step, _data, _params, currentStep) {
  const nodes = [
    { x: 100, y: 100, label: 'Observation' },
    { x: 300, y: 100, label: 'Question' },
    { x: 500, y: 100, label: 'Hypothesis' },
    { x: 500, y: 230, label: 'Experiment' },
    { x: 300, y: 230, label: 'Data' },
    { x: 100, y: 230, label: 'Conclusion' },
  ];
  const edges = [
    { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 },
    { from: 3, to: 4 }, { from: 4, to: 5 }, { from: 5, to: 2, kind: 'dotted' },
  ];
  return (
    <>
      <text x="300" y={40} textAnchor="middle" fontSize={13} fontWeight="700" fill="#1E293B">The Scientific Method (cycle)</text>
      {edges.map((e, i) => {
        const a = nodes[e.from];
        const b = nodes[e.to];
        const active = Math.max(e.from, e.to) <= currentStep;
        return <Vec key={i} x1={a.x} y1={a.y + (e.kind === 'dotted' ? 0 : 18)} x2={b.x} y2={b.y - (e.kind === 'dotted' ? 0 : 18)} color={active ? '#7C3AED' : '#CBD5E1'} dash={e.kind === 'dotted' ? '5 4' : undefined} />;
      })}
      {nodes.map((n, i) => {
        const active = i <= currentStep;
        return (
          <motion.g key={i} animate={{ opacity: active ? 1 : 0.4 }} transition={{ duration: 0.3 }}>
            <rect x={n.x - 70} y={n.y - 22} width={140} height={44} rx={12} fill={active ? '#DDD6FE' : '#F1F5F9'} stroke={active ? '#7C3AED' : '#CBD5E1'} strokeWidth={2} />
            <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize={12} fontWeight="700" fill="#1E293B">{n.label}</text>
          </motion.g>
        );
      })}
      <text x="300" y={330} textAnchor="middle" fontSize={11} fill="#64748B">If data refutes the hypothesis → refine and repeat (dashed loop).</text>
    </>
  );
}

// =============================================================================
// Dispatch
// =============================================================================
const RENDERERS = {
  // Generics
  concept_grid: renderConceptGrid,
  concept_flowchart: renderConceptFlowchart,
  info_diagram: renderInfoDiagram,
  // Ch 1
  unit_conversion: renderUnitConversion,
  measurement_error: renderMeasurementError,
  significant_figures: renderSignificantFigures,
  length_instruments: renderLengthInstruments,
  // Ch 2
  scalars_vectors: renderScalarsVectors,
  motion_types: renderMotionTypes,
  distance_displacement: renderDistanceDisplacement,
  velocity_time_graph: renderVelocityTimeGraph,
  acceleration_animation: renderAccelerationAnimation,
  equations_of_motion: renderEquationsOfMotion,
  gravity_motion: renderGravityMotion,
  // Ch 3
  newtons_laws: renderNewtonsLaws,
  mass_weight: renderMassWeight,
  friction_force: renderFrictionForce,
  momentum_impulse: renderMomentumImpulse,
  momentum_collision: renderMomentumCollision,
  // Ch 4
  parallel_forces: renderParallelForces,
  torque_moment: renderTorqueMoment,
  force_resolution: renderForceResolution,
  couple_rotation: renderCoupleRotation,
  centre_of_gravity: renderCentreOfGravity,
  equilibrium_beam: renderEquilibriumBeam,
  centripetal_force: renderCentripetalForce,
  // Ch 5
  work_done: renderWorkDone,
  kinetic_energy: renderKineticEnergy,
  potential_energy: renderPotentialEnergy,
  ke_pe_interchange: renderKePeInterchange,
  power_calculation: renderPowerCalculation,
  simple_machines: renderSimpleMachines,
  // Ch 6
  elasticity_plasticity: renderElasticityPlasticity,
  hookes_law: renderHookesLaw,
  density_measurement: renderDensityMeasurement,
  pressure_solids: renderPressureSolids,
  pressure_depth: renderPressureDepth,
  atmospheric_pressure: renderAtmosphericPressure,
  pascals_law: renderPascalsLaw,
  // Ch 7
  kinetic_molecular_theory: renderKineticMolecularTheory,
  temperature_heat_energy: renderTemperatureHeatEnergy,
  thermometric_property: renderThermometricProperty,
  temperature_scales: renderTemperatureScales,
  thermometer_sensitivity: renderThermometerSensitivity,
  liquid_in_glass_thermometer: renderLiquidInGlassThermometer,
  // Ch 8
  magnetic_field_lines: renderMagneticFieldLines,
  electromagnet: renderElectromagnet,
  domain_theory: renderDomainTheory,
  // Ch 9
  scientific_method: renderScientificMethod,
};

export const PHYSICS_TYPE_SET = new Set(Object.keys(RENDERERS));

// =============================================================================
// Component
// =============================================================================
export function PhysicsTemplate({ data, currentStep = 0, paramValues = {} }) {
  const type = data?.type ?? '';
  const step = data?.steps?.[currentStep];
  const render = RENDERERS[type];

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
            <filter id="phys-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.1" />
            </filter>
            <marker id="phys-arrow-purple" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M 0 0 L 8 4 L 0 8 Z" fill="#8B5CF6" />
            </marker>
            <marker id="phys-arrow-indigo" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M 0 0 L 8 4 L 0 8 Z" fill="#818CF8" />
            </marker>
          </defs>
          {render ? render(step, data, paramValues, currentStep) : (
            <text x="300" y="200" textAnchor="middle" fontSize={14} fill="#94A3B8">No renderer for type: {type}</text>
          )}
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

export default PhysicsTemplate;
