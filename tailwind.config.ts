import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          light: '#F4F2EE',
          dark: '#0B0D10',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#1E1E1E',
        },
        ink: {
          light: '#1E1E1E',
          dark: '#FFFFFF',
        },
        mid: '#2B2B2B',
        accent: '#0333FF',
        lavender: '#B332DA',
      },
      fontFamily: {
        display: ['"Helvetica Neue"', 'HelveticaNeue', 'Helvetica', 'Inter', 'Arial', 'sans-serif'],
        sans: ['"Helvetica Neue"', 'HelveticaNeue', 'Helvetica', 'Inter', 'Arial', 'sans-serif'],
      },
      fontSize: {
        hero: ['clamp(56px, 7vw, 96px)', { lineHeight: '0.92', letterSpacing: '-0.02em', fontWeight: '900' }],
        section: ['clamp(36px, 4.5vw, 64px)', { lineHeight: '1.02', letterSpacing: '-0.015em', fontWeight: '800' }],
        eyebrow: ['12px', { lineHeight: '1.4', letterSpacing: '0.18em', fontWeight: '500' }],
        button: ['13px', { lineHeight: '1.2', letterSpacing: '0.08em', fontWeight: '600' }],
      },
      backdropBlur: {
        glass: '28px',
      },
    },
  },
  plugins: [],
};

export default config;
