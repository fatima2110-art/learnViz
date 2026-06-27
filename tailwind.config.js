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
      canvas: '#F8FAFC',
      surface: '#FFFFFF',
      border: '#E2E8F0',
      ink: {
        DEFAULT: '#0F172A',
        muted: '#64748B',
      },
      accent: {
        DEFAULT: '#10B981',
        warm: '#F97316',
      },
      // Subjects keep their existing flat colors for any code that uses
      // `bg-subject-bio` etc., and add a nested pastel set for the new
      // landing page (e.g. `bg-subject-chem-bg`, `text-subject-chem-text`).
      subject: {
        math: {
          DEFAULT: '#0EA5E9',
          bg: '#E0F2FE',
          border: '#BAE6FD',
          accent: '#0369A1',
          text: '#075985',
        },
        bio: {
          DEFAULT: '#10B981',
          bg: '#D1FAE5',
          border: '#A7F3D0',
          accent: '#047857',
          text: '#065F46',
        },
        chem: {
          DEFAULT: '#F59E0B',
          bg: '#FEF3C7',
          border: '#FDE68A',
          accent: '#B45309',
          text: '#78350F',
        },
        phys: {
          DEFAULT: '#8B5CF6',
          bg: '#F3E8FF',
          border: '#E9D5FF',
          accent: '#6D28D9',
          text: '#581C87',
        },
        cs: '#EC4899',
        eng: '#64748B',
      },
      premium: '#0F766E',
      // ── Landing page brand palette (Sky Blue) ─────────────────────────
      brand: {
        50:  '#F0FDF4',
        100: '#DCFCE7',
        200: '#BBF7D0',
        300: '#86EFAC',
        400: '#4ADE80',
        500: '#10B981',
        600: '#059669',
        700: '#047857',
        800: '#065F46',
        900: '#064E3B',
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
        200: '#E2E8F0',
        300: '#CBD5E1',
        400: '#94A3B8',
        500: '#64748B',
        600: '#475569',
      },
    },
    fontFamily: {
      display: ['"Plus Jakarta Sans"', 'sans-serif'],
      sans: ['Inter', 'sans-serif'],
      sora: ['"Plus Jakarta Sans"', 'sans-serif'],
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
