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
      subject: {
        math: '#3B82F6',
        bio: '#10B981',
        chem: '#F59E0B',
        phys: '#8B5CF6',
        cs: '#EC4899',
        eng: '#64748B',
      },
      premium: '#0F766E',
    },
    fontFamily: {
      display: ['"Space Grotesk"', 'sans-serif'],
      sans: ['Inter', 'sans-serif'],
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
