// VisioLab login mascot — a friendly hoodie-wearing student, drawn entirely
// with inline SVG primitives (no external image files).
//
//   mode    "idle"  -> arms relaxed low, holding a little open book
//           "cover" -> both arms swing up and cover the eyes
//           "peek"  -> arms lower, the left eye peeks out
//   pointer { x, y } in the SVG's own viewBox space (or null) -> pupils track it
//
// The parent passes `svgRef` so a pointer hook can map the cursor into the
// 0..280 / 0..340 viewBox coordinate space this character is drawn in.

// Eye centres in viewBox space — the pupils live inside these.
const EYES = [
  { cx: 118, cy: 130 },
  { cx: 162, cy: 130 },
];
const MAX_TRAVEL = 6; // px a pupil may stray from its eye centre

// Arm rotations (degrees) per mode. The arms are drawn in the "cover" pose
// (hands over the eyes) at rotation 0, so the covering position is accurate by
// construction; idle/peek swing them down from there.
const ARM_ROT = {
  idle: { left: 162, right: -162 },
  cover: { left: 0, right: 0 },
  peek: { left: 150, right: -38 },
};

const armStyle = (rotation, origin) => ({
  transformBox: 'view-box',
  transformOrigin: origin,
  transform: `rotate(${rotation}deg)`,
  transition: 'transform 0.5s cubic-bezier(0.34, 1.26, 0.5, 1)',
});

// Clamped pupil offset toward the pointer.
function pupilOffset(eye, pointer) {
  if (!pointer) return { x: 0, y: 0 };
  const dx = pointer.x - eye.cx;
  const dy = pointer.y - eye.cy;
  const len = Math.hypot(dx, dy) || 1;
  const reach = Math.min(MAX_TRAVEL, len);
  return { x: (dx / len) * reach, y: (dy / len) * reach };
}

export default function MascotIllustration({ mode = 'idle', pointer = null, svgRef }) {
  const rot = ARM_ROT[mode] ?? ARM_ROT.idle;

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 280 340"
      role="img"
      aria-label="VisioLab student mascot"
      className="h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id="mascot-hoodie" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>

      {/* ── Hoodie body ─────────────────────────────────────────────── */}
      <path
        d="M82,182 H198 Q214,182 216,210 L222,330 Q224,340 210,340 H70 Q56,340 58,330 L64,210 Q66,182 82,182 Z"
        fill="url(#mascot-hoodie)"
      />
      {/* Pocket + drawstrings */}
      <path d="M104,276 H176 Q176,304 140,304 Q104,304 104,276 Z" fill="#6D28D9" opacity="0.55" />
      <path d="M132,196 L128,240" stroke="#EDE9FE" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M148,196 L152,240" stroke="#EDE9FE" strokeWidth="4" strokeLinecap="round" fill="none" />

      {/* Neck */}
      <rect x="128" y="158" width="24" height="30" rx="11" fill="#E8B79B" />

      {/* ── Head ────────────────────────────────────────────────────── */}
      {/* Hood rim behind the face */}
      <ellipse cx="140" cy="120" rx="74" ry="78" fill="#7C3AED" />
      <ellipse cx="140" cy="124" rx="66" ry="70" fill="#8B5CF6" />
      {/* Ears */}
      <ellipse cx="87" cy="122" rx="8" ry="12" fill="#F4D3BE" />
      <ellipse cx="193" cy="122" rx="8" ry="12" fill="#F4D3BE" />
      {/* Face */}
      <circle cx="140" cy="118" r="54" fill="#F4D3BE" />
      {/* Hair cap */}
      <path d="M90,114 Q94,60 140,58 Q186,60 190,114 Q168,88 140,88 Q112,88 90,114 Z" fill="#3A2E4D" />

      {/* Cheeks */}
      <ellipse cx="108" cy="148" rx="8" ry="5" fill="#F2A39A" opacity="0.5" />
      <ellipse cx="172" cy="148" rx="8" ry="5" fill="#F2A39A" opacity="0.5" />

      {/* Eyebrows */}
      <rect x="108" y="112" width="20" height="5" rx="2.5" fill="#3A2E4D" />
      <rect x="152" y="112" width="20" height="5" rx="2.5" fill="#3A2E4D" />

      {/* Eyes — whites + tracking irises/pupils */}
      {EYES.map((eye) => {
        const off = pupilOffset(eye, pointer);
        return (
          <g key={eye.cx}>
            <ellipse cx={eye.cx} cy={eye.cy} rx="11" ry="12" fill="#FFFFFF" />
            <g
              style={{
                transform: `translate(${off.x}px, ${off.y}px)`,
                transition: 'transform 0.12s ease-out',
              }}
            >
              <circle cx={eye.cx} cy={eye.cy} r="7" fill="#4C2A85" />
              <circle cx={eye.cx} cy={eye.cy} r="3.4" fill="#1B1130" />
              <circle cx={eye.cx + 2.2} cy={eye.cy - 2.4} r="1.6" fill="#FFFFFF" />
            </g>
          </g>
        );
      })}

      {/* Nose + smile */}
      <path d="M138,134 L140,144 L145,143" stroke="#D89B82" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M123,149 Q140,162 157,149" stroke="#B5654F" strokeWidth="3" strokeLinecap="round" fill="none" />

      {/* ── Open book (idle only) ───────────────────────────────────── */}
      {mode === 'idle' && (
        <g>
          <path d="M140,250 Q120,244 104,250 L104,278 Q120,272 140,278 Z" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="2" strokeLinejoin="round" />
          <path d="M140,250 Q160,244 176,250 L176,278 Q160,272 140,278 Z" fill="#FFFFFF" stroke="#6D28D9" strokeWidth="2" strokeLinejoin="round" />
          <path d="M112,256 H132 M112,263 H132 M148,256 H168 M148,263 H168" stroke="#C4B5E8" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {/* ── Arms (drawn last so they cover the face) ────────────────── */}
      <g style={armStyle(rot.left, '110px 196px')}>
        <path d="M110,196 L118,128" stroke="#6D28D9" strokeWidth="22" strokeLinecap="round" fill="none" />
        <circle cx="118" cy="128" r="13" fill="#F4D3BE" />
      </g>
      <g style={armStyle(rot.right, '170px 196px')}>
        <path d="M170,196 L162,128" stroke="#6D28D9" strokeWidth="22" strokeLinecap="round" fill="none" />
        <circle cx="162" cy="128" r="13" fill="#F4D3BE" />
      </g>
    </svg>
  );
}
