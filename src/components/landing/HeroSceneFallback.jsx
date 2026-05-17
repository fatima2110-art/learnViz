// Pastel SVG atom — primary hero centerpiece for the light landing page.
// Three.js HeroScene is kept lazy behind Suspense but this SVG is what
// renders by default (the visual reference uses SVG, and it ships ~0 KB
// extra vs the Three.js bundle).
//
// Orbit rings spin via Framer Motion on their wrapping <g> elements.
// Electrons travel along their elliptical paths via scoped CSS @keyframes —
// Framer Motion can't cleanly set SVG transform-origin for translateX-then-
// rotate compositions, so the small electron orbital motion is the one
// place CSS @keyframes still live.
import { motion } from 'framer-motion';

export function HeroSceneFallback() {
  return (
    <div
      className="relative w-full h-full flex items-center justify-center"
      aria-hidden="true"
    >
      <style>{`
        @keyframes hero-electron-1 {
          from { transform: rotate(0deg)   translateX(90px) rotate(0deg);    }
          to   { transform: rotate(360deg) translateX(90px) rotate(-360deg); }
        }
        @keyframes hero-electron-2 {
          from { transform: rotate(65deg)  translateX(86px) rotate(-65deg);  }
          to   { transform: rotate(425deg) translateX(86px) rotate(-425deg); }
        }
        @keyframes hero-electron-3 {
          from { transform: rotate(-65deg) translateX(88px) rotate(65deg);   }
          to   { transform: rotate(295deg) translateX(88px) rotate(-295deg); }
        }
        .hero-electron {
          transform-box: fill-box;
          transform-origin: 110px 110px;
        }
        .hero-electron.e1 { animation: hero-electron-1 3.2s linear infinite; }
        .hero-electron.e2 { animation: hero-electron-2 4.8s linear infinite; }
        .hero-electron.e3 { animation: hero-electron-3 6.5s linear infinite reverse; }
      `}</style>

      <motion.svg
        viewBox="0 0 220 220"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
        animate={{ rotate: 360 }}
        transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
      >
        <defs>
          <radialGradient id="hero-nucleus" cx="35%" cy="30%" r="70%">
            <stop offset="0%"  stopColor="#DDD6FE" />
            <stop offset="55%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#4C1D95" />
          </radialGradient>
          <radialGradient id="hero-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%"  stopColor="rgba(167,139,250,0.25)" />
            <stop offset="60%" stopColor="rgba(167,139,250,0.05)" />
            <stop offset="100%" stopColor="rgba(167,139,250,0)" />
          </radialGradient>
          <filter id="hero-soft-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <filter id="hero-strong-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* Halo */}
        <circle cx="110" cy="110" r="65" fill="url(#hero-halo)" />
        {/* Inner soft ring */}
        <circle
          cx="110" cy="110" r="45"
          fill="none"
          stroke="rgba(167,139,250,0.12)"
          strokeWidth="20"
        />

        {/* Three elliptical orbits — counter-rotated so they don't sync */}
        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
        >
          <ellipse
            cx="110" cy="110" rx="92" ry="32"
            fill="none"
            stroke="#A78BFA"
            strokeWidth="1.8"
            opacity="0.55"
          />
        </motion.g>
        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          animate={{ rotate: -360 }}
          transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
        >
          <ellipse
            cx="110" cy="110" rx="86" ry="30"
            fill="none"
            stroke="#C4B5FD"
            strokeWidth="1.2"
            opacity="0.4"
            transform="rotate(65 110 110)"
          />
        </motion.g>
        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
        >
          <ellipse
            cx="110" cy="110" rx="90" ry="28"
            fill="none"
            stroke="#DDD6FE"
            strokeWidth="1"
            opacity="0.35"
            transform="rotate(-65 110 110)"
          />
        </motion.g>

        {/* Nucleus — soft 3D sphere */}
        <circle
          cx="110" cy="110" r="22"
          fill="url(#hero-nucleus)"
          filter="url(#hero-soft-glow)"
        />
        <circle cx="102" cy="103" r="7" fill="rgba(255,255,255,0.2)" />
        <circle cx="116" cy="118" r="4" fill="rgba(255,255,255,0.1)" />

        {/* Three orbiting electrons — color-coded */}
        <circle
          className="hero-electron e1"
          cx="110" cy="110" r="6"
          fill="#FDE68A"
          filter="url(#hero-strong-glow)"
        />
        <circle
          className="hero-electron e2"
          cx="110" cy="110" r="5"
          fill="#6EE7B7"
          filter="url(#hero-soft-glow)"
        />
        <circle
          className="hero-electron e3"
          cx="110" cy="110" r="5"
          fill="#FCA5A5"
          filter="url(#hero-soft-glow)"
        />
      </motion.svg>
    </div>
  );
}

export default HeroSceneFallback;
