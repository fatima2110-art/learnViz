import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      inherit: 'inherit',
      white: '#FFFFFF',
      black: '#000000',
      canvas: '#FBFAF7',
      surface: '#FFFFFF',
      border: '#EBE8E2',
      ink: {
        DEFAULT: '#1A1A1F',
        muted: '#6B6B72',
      },
      accent: {
        DEFAULT: '#3B5BDB',
        warm: '#E8956E',
      },
      // Subjects keep their existing flat colors for any code that uses
      // `bg-subject-bio` etc., and add a nested pastel set for the new
      // landing page (e.g. `bg-subject-chem-bg`, `text-subject-chem-text`).
      subject: {
        math: {
          DEFAULT: '#3B82F6',
          bg: '#D4E8FF',
          border: '#99CAFF',
          accent: '#2A5A8A',
          text: '#0F3A6A',
        },
        bio: {
          DEFAULT: '#10B981',
          bg: '#D4FFEC',
          border: '#88DDAF',
          accent: '#276649',
          text: '#134430',
        },
        chem: {
          DEFAULT: '#F59E0B',
          bg: '#EDE4FF',
          border: '#C4AFFF',
          accent: '#5B3FA0',
          text: '#3D1F8A',
        },
        phys: {
          DEFAULT: '#8B5CF6',
          bg: '#FFE4D8',
          border: '#FFBB99',
          accent: '#A04030',
          text: '#7A2010',
        },
        cs: '#EC4899',
        eng: '#64748B',
      },
      premium: '#0F766E',
      // ── Landing page brand palette (lavender) ─────────────────────────
      // Used by the marketing landing page hero, stats, and CTA. The rest
      // of the app continues to use the `accent` and `ink` tokens above.
      brand: {
        50:  '#F5F0FF',
        100: '#EDE4FF',
        200: '#DDD0FF',
        300: '#C4AFFF',
        400: '#A78BFA',
        500: '#9B7BC7',
        600: '#7B5EA7',
        700: '#5B3FA0',
        800: '#3D1F8A',
        900: '#1E1A3C',
      },
      red: {
        300: '#FCA5A5',
      },
      emerald: {
        300: '#6EE7B7',
      },
      blue: {
        300: '#93C5FD',
      },
      gray: {
        200: '#E5E7EB',
        300: '#D1D5DB',
        400: '#9CA3AF',
        500: '#6B7280',
        600: '#4B5563',
      },
    },
    fontFamily: {
      display: ['"Space Grotesk"', 'sans-serif'],
      sans: ['Inter', 'sans-serif'],
      sora: ['Sora', 'system-ui', 'sans-serif'],
      mono: ['"JetBrains Mono"', 'monospace'],
      urdu: ['"Noto Nastaliq Urdu"', 'serif'],
    },
    extend: {
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        soft: '0 1px 3px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)',
        lift: '0 4px 12px rgba(0,0,0,0.08), 0 16px 40px rgba(0,0,0,0.10)',
      },
    },
  },
  plugins: [typography],
};
