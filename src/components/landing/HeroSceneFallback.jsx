import { motion, useReducedMotion } from 'framer-motion';

const NODES = [
  { id: 'top', cx: 250, cy: 90, color: '#3B82F6' },
  { id: 'left', cx: 110, cy: 230, color: '#10B981' },
  { id: 'right', cx: 390, cy: 230, color: '#F59E0B' },
  { id: 'bottom', cx: 250, cy: 370, color: '#8B5CF6' },
];

const CENTER = { x: 250, y: 230 };

export function HeroSceneFallback() {
  const reduced = useReducedMotion();

  return (
    <div className="relative w-full h-[320px] sm:h-[400px] flex items-center justify-center">
      <motion.svg
        viewBox="0 0 500 460"
        className="w-full max-w-md h-full"
        aria-hidden="true"
        animate={reduced ? undefined : { rotate: [0, 360] }}
        transition={
          reduced
            ? undefined
            : { duration: 60, ease: 'linear', repeat: Infinity }
        }
        style={{ transformOrigin: 'center' }}
      >
        <defs>
          {NODES.map((node) => (
            <radialGradient
              key={node.id}
              id={`grad-${node.id}`}
              cx="35%"
              cy="35%"
              r="70%"
            >
              <stop offset="0%" stopColor={node.color} stopOpacity="1" />
              <stop offset="100%" stopColor={node.color} stopOpacity="0.7" />
            </radialGradient>
          ))}
          <filter id="soft-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Bonds */}
        {NODES.map((node) => (
          <line
            key={`bond-${node.id}`}
            x1={CENTER.x}
            y1={CENTER.y}
            x2={node.cx}
            y2={node.cy}
            stroke="#1A1A1F"
            strokeOpacity="0.18"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        ))}

        {/* Center node */}
        <circle cx={CENTER.x} cy={CENTER.y} r="14" fill="#1A1A1F" opacity="0.22" />

        {/* Spheres */}
        {NODES.map((node) => (
          <g key={node.id} filter="url(#soft-glow)">
            <circle
              cx={node.cx}
              cy={node.cy}
              r="46"
              fill={`url(#grad-${node.id})`}
            />
            <circle
              cx={node.cx - 14}
              cy={node.cy - 14}
              r="12"
              fill="white"
              opacity="0.35"
            />
          </g>
        ))}
      </motion.svg>
    </div>
  );
}

export default HeroSceneFallback;
