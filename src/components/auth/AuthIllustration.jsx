import { motion } from 'framer-motion';
import { Atom, Leaf, Sigma, Braces, ArrowUpRight, Type } from 'lucide-react';
import { cn } from '@/lib/cn';

function FloatShape({ className, duration = 6, delay = 0, drift = 12, children }) {
  return (
    <motion.div
      className={cn('absolute drop-shadow-sm', className)}
      animate={{ y: [0, -drift, 0] }}
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}

function OpenBook({ className, compact = false }) {
  return (
    <svg
      viewBox="0 0 320 220"
      role="presentation"
      aria-hidden="true"
      className={cn('h-auto', compact ? 'w-60 lg:w-72' : 'w-72 lg:w-96', className)}
    >
      <defs>
        <linearGradient id="page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F5F2EC" />
        </linearGradient>
        <linearGradient id="spine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1A1A1F" />
          <stop offset="100%" stopColor="#3A3A45" />
        </linearGradient>
      </defs>

      {/* Soft cast shadow */}
      <ellipse cx="160" cy="200" rx="140" ry="10" fill="#1A1A1F" opacity="0.06" />

      {/* Left page */}
      <path
        d="M30 40 Q90 22 158 36 L158 188 Q90 174 30 192 Z"
        fill="url(#page)"
        stroke="#EBE8E2"
        strokeWidth="1.5"
      />
      {/* Right page */}
      <path
        d="M290 40 Q230 22 162 36 L162 188 Q230 174 290 192 Z"
        fill="url(#page)"
        stroke="#EBE8E2"
        strokeWidth="1.5"
      />
      {/* Spine */}
      <rect x="158" y="34" width="4" height="156" rx="1" fill="url(#spine)" />

      {/* Text lines — left */}
      <g stroke="#D5D0C6" strokeWidth="2" strokeLinecap="round">
        <line x1="50" y1="68" x2="140" y2="60" />
        <line x1="50" y1="84" x2="140" y2="76" />
        <line x1="50" y1="100" x2="120" y2="93" />
        <line x1="50" y1="120" x2="140" y2="115" />
        <line x1="50" y1="136" x2="130" y2="132" />
        <line x1="50" y1="152" x2="140" y2="149" />
      </g>

      {/* Equation accent on right page */}
      <g fontFamily="JetBrains Mono, monospace" fill="#1A1A1F">
        <text x="180" y="76" fontSize="14" fontWeight="500">a² + b²</text>
        <text x="180" y="98" fontSize="14" fontWeight="500" fill="#3B5BDB">= c²</text>
      </g>
      <g stroke="#D5D0C6" strokeWidth="2" strokeLinecap="round">
        <line x1="180" y1="120" x2="270" y2="116" />
        <line x1="180" y1="136" x2="260" y2="133" />
        <line x1="180" y1="152" x2="270" y2="149" />
      </g>
    </svg>
  );
}

export function AuthIllustration({ className, compact = false, header = null }) {
  // The book + orbiting subject symbols. Shared by both layouts.
  const stage = (
    <div className="relative">
      <OpenBook compact={compact} />

      {/* Floating shapes — each in a subject hue */}
      <FloatShape className="-top-10 -left-12 text-subject-bio" duration={5.4} delay={0}>
        <Leaf className="h-9 w-9" strokeWidth={1.6} />
      </FloatShape>

      <FloatShape className="-top-16 left-1/3 text-subject-chem" duration={6.6} delay={0.4}>
        <Atom className="h-12 w-12" strokeWidth={1.4} />
      </FloatShape>

      <FloatShape className="-top-8 -right-14 text-subject-math" duration={5.0} delay={0.2}>
        <Sigma className="h-10 w-10" strokeWidth={1.6} />
      </FloatShape>

      <FloatShape className="top-1/2 -right-20 text-subject-phys" duration={7.2} delay={0.8}>
        <ArrowUpRight className="h-11 w-11" strokeWidth={1.6} />
      </FloatShape>

      <FloatShape className="-bottom-12 -right-8 text-subject-cs" duration={5.8} delay={0.6} drift={10}>
        <Braces className="h-9 w-9" strokeWidth={1.6} />
      </FloatShape>

      <FloatShape className="-bottom-14 left-12 text-subject-eng" duration={6.2} delay={1.0} drift={14}>
        <Type className="h-10 w-10" strokeWidth={1.5} />
      </FloatShape>

      {/* Tiny dot constellations */}
      <motion.div
        className="absolute top-16 -left-24 flex flex-col gap-1.5"
        animate={{ y: [0, -6, 0], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-ink/40" />
        <span className="h-1.5 w-1.5 rounded-full bg-ink/30" />
        <span className="h-1.5 w-1.5 rounded-full bg-ink/20" />
      </motion.div>
      <motion.div
        className="absolute bottom-8 -left-16 flex gap-1.5"
        animate={{ y: [0, -6, 0], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-ink/40" />
        <span className="h-1.5 w-1.5 rounded-full bg-ink/30" />
      </motion.div>
    </div>
  );

  const quote = (
    <>
      <p className={cn('font-display leading-snug text-ink/70 max-w-md', compact ? 'text-sm' : 'text-lg')}>
        “See the science. Solve the equation. Remember it forever.”
      </p>
      <p className="mt-2 text-xs uppercase tracking-[0.18em] text-ink-muted">
        Punjab Textbook Board · Class 9–12
      </p>
    </>
  );

  return (
    <div
      className={cn(
        'relative h-full w-full overflow-hidden',
        // Soft warm gradient for the illustration column
        'bg-[radial-gradient(circle_at_30%_20%,rgba(232,149,110,0.10),transparent_55%),radial-gradient(circle_at_75%_80%,rgba(59,91,219,0.10),transparent_55%)]',
        className,
      )}
      aria-hidden="true"
    >
      {/* Decorative blurred blobs in background */}
      <div className="absolute -top-32 -left-20 h-96 w-96 rounded-full bg-subject-bio/10 blur-3xl" />
      <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-subject-phys/10 blur-3xl" />

      {/* Faint grid */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.07]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1A1A1F" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>

      {compact ? (
        // Compact (Signup, narrow panel): evenly distribute headline · book · quote
        // down the column so there's no dead space top-heavy or at the bottom.
        <div className="relative z-10 flex h-full flex-col gap-6 px-8 py-10">
          {header && <div className="shrink-0">{header}</div>}
          <div className="flex min-h-0 flex-1 items-center justify-center">{stage}</div>
          <div className="shrink-0">{quote}</div>
        </div>
      ) : (
        // Default (Login half-panel, bare callers): centered book + bottom-pinned
        // quote — unchanged.
        <>
          <div className="relative z-10 flex h-full w-full items-center justify-center px-12">
            {stage}
          </div>
          <div className="absolute z-10 bottom-10 left-12 right-12">{quote}</div>
        </>
      )}
    </div>
  );
}

export default AuthIllustration;
