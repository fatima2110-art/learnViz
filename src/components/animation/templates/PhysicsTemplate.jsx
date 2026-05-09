import { motion } from 'framer-motion';

// Block geometry constants (all in SVG units, viewBox 0 0 600 340)
const GROUND_Y  = 282;
const BLOCK_W   = 68;
const BLOCK_H   = 68;
const BLOCK_ORIGIN_X = 48; // left edge of block when to_x = 0
const BLOCK_TOP_Y    = GROUND_Y - BLOCK_H;        // 214
const BLOCK_MID_Y    = GROUND_Y - BLOCK_H / 2;    // 248

const FORCE_LEN = 72; // length of force arrow

// Ground hatching marks
const HATCH_COUNT = 22;

export function PhysicsTemplate({ data, currentStep }) {
  const step = data?.steps?.[currentStep];
  const toX  = step?.animate_block?.to_x ?? 0;

  // Block left edge in SVG coordinates
  const blockLeftX  = BLOCK_ORIGIN_X + toX;
  const blockRightX = blockLeftX + BLOCK_W;
  const blockCenterX = blockLeftX + BLOCK_W / 2;

  // Show force arrow whenever block has moved (or is about to move)
  const forceVisible = toX > 0;

  // Highlight the relevant variable per step
  const varHighlight =
    currentStep === 0 ? null :
    currentStep === 1 ? 'F' :
    'a';

  return (
    <div className="absolute inset-0 flex flex-col">
      {/* Formula header */}
      {data?.formula && (
        <div className="flex items-center justify-center gap-2 border-b border-border/40 bg-surface/80 px-4 py-2.5 backdrop-blur-sm">
          {data.formula.split('').map((ch, i) => {
            const isVar = /[Fma]/.test(ch);
            const highlighted = isVar && ch === varHighlight;
            return (
              <span
                key={i}
                className={`font-display text-lg font-semibold tracking-tight transition-colors duration-300 ${
                  highlighted ? 'text-accent' : isVar ? 'text-ink' : 'text-ink-muted'
                }`}
              >
                {ch}
              </span>
            );
          })}
        </div>
      )}

      {/* SVG physics scene */}
      <div className="relative flex-1 overflow-hidden">
        <svg
          viewBox="0 0 600 340"
          className="h-full w-full"
          style={{ fontFamily: 'Space Grotesk, sans-serif' }}
        >
          <defs>
            {/* Arrowhead marker */}
            <marker
              id="phys-arrow"
              markerWidth={10}
              markerHeight={7}
              refX={9}
              refY={3.5}
              orient="auto"
            >
              <polygon points="0 0, 10 3.5, 0 7" fill="#3B5BDB" />
            </marker>
            <filter id="block-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.1" />
            </filter>
          </defs>

          {/* Ground surface line */}
          <line x1={0} y1={GROUND_Y} x2={600} y2={GROUND_Y} stroke="#6B7280" strokeWidth={2} />

          {/* Ground hatching */}
          {Array.from({ length: HATCH_COUNT }, (_, i) => (
            <line
              key={i}
              x1={i * 28}
              y1={GROUND_Y}
              x2={i * 28 - 12}
              y2={GROUND_Y + 14}
              stroke="#D1D5DB"
              strokeWidth={1.2}
            />
          ))}

          {/* Force arrow (separate from block group so it stays at block edge) */}
          <motion.line
            animate={{
              x1: blockRightX,
              x2: forceVisible ? blockRightX + FORCE_LEN : blockRightX,
              opacity: forceVisible ? 1 : 0,
            }}
            y1={BLOCK_MID_Y}
            y2={BLOCK_MID_Y}
            stroke="#3B5BDB"
            strokeWidth={2.5}
            markerEnd="url(#phys-arrow)"
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Force label */}
          <motion.text
            animate={{
              x: blockRightX + FORCE_LEN + 10,
              opacity: forceVisible ? 1 : 0,
            }}
            y={BLOCK_MID_Y + 1}
            dominantBaseline="middle"
            fontSize={16}
            fontWeight="700"
            fill="#3B5BDB"
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            F
          </motion.text>

          {/* Block (animated via group translate) */}
          <motion.g
            animate={{ x: toX }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            filter="url(#block-shadow)"
          >
            <rect
              x={BLOCK_ORIGIN_X}
              y={BLOCK_TOP_Y}
              width={BLOCK_W}
              height={BLOCK_H}
              rx={5}
              fill="#DBEAFE"
              stroke="#93C5FD"
              strokeWidth={2}
            />
            {/* Mass label */}
            <text
              x={BLOCK_ORIGIN_X + BLOCK_W / 2}
              y={BLOCK_MID_Y + 1}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={13}
              fontWeight="600"
              fill="#1E40AF"
            >
              2 kg
            </text>
          </motion.g>

          {/* Velocity arrow (appears when block is accelerating — step ≥ 2) */}
          {currentStep >= 2 && (
            <motion.g
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.4 }}
            >
              <motion.text
                animate={{ x: blockCenterX }}
                y={BLOCK_TOP_Y - 24}
                textAnchor="middle"
                fontSize={12}
                fill="#7C3AED"
                fontWeight="600"
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                a = 5 m/s²  →
              </motion.text>
            </motion.g>
          )}
        </svg>
      </div>

      {/* Step info strip */}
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

export default PhysicsTemplate;
