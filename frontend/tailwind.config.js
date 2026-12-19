/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        volt: {
          50: '#f8ffe8',
          100: '#efffd0',
          200: '#ddffa6',
          300: '#c9ff70',
          400: '#b6ff3b',
          500: '#9cf016',
          600: '#7ccb0b',
          700: '#5e9c08',
          800: '#4b7a0c',
          900: '#3e6510',
          950: '#1f3503',
        },
        ink: {
          950: '#040605',
          900: '#060908',
          850: '#080c0a',
          800: '#0b100d',
          750: '#0e1511',
          700: '#121b15',
          600: '#18241c',
          500: '#223126',
          400: '#324638',
        },
        mint: {
          300: '#7dfdd0',
          400: '#3ff0b3',
          500: '#12d996',
          600: '#08b47a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Sora', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 32px -8px rgb(182 255 59 / 0.55)',
        'glow-sm': '0 0 18px -6px rgb(182 255 59 / 0.55)',
        'glow-lg': '0 0 70px -16px rgb(182 255 59 / 0.5)',
        panel: '0 24px 60px -30px rgb(0 0 0 / 0.9)',
        'inner-line': 'inset 0 1px 0 0 rgb(255 255 255 / 0.05)',
      },
      backgroundImage: {
        'volt-gradient': 'linear-gradient(120deg, #b6ff3b 0%, #3ff0b3 100%)',
        'volt-gradient-soft': 'linear-gradient(135deg, rgba(182,255,59,0.16) 0%, rgba(63,240,179,0.10) 100%)',
        'volt-text': 'linear-gradient(110deg, #e9ffbd 0%, #b6ff3b 45%, #3ff0b3 100%)',
        'panel-gradient': 'linear-gradient(160deg, rgba(255,255,255,0.055) 0%, rgba(255,255,255,0.015) 45%, rgba(182,255,59,0.035) 100%)',
        'app-radial': 'radial-gradient(1200px 700px at 75% -10%, #122014 0%, #070b09 48%, #040605 100%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-16px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.5', filter: 'brightness(1)' },
          '50%': { opacity: '1', filter: 'brightness(1.4)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'scan-line': {
          '0%': { transform: 'translateY(-10%)', opacity: '0' },
          '20%': { opacity: '0.8' },
          '80%': { opacity: '0.8' },
          '100%': { transform: 'translateY(1100%)', opacity: '0' },
        },
        'gradient-pan': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
        'breathe': {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.45' },
          '50%': { transform: 'scale(1.08)', opacity: '0.7' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.5s ease both',
        float: 'float 7s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 4s ease-in-out infinite',
        shimmer: 'shimmer 2s linear infinite',
        marquee: 'marquee 32s linear infinite',
        'scan-line': 'scan-line 4s ease-in-out infinite',
        'gradient-pan': 'gradient-pan 7s ease infinite',
        'spin-slow': 'spin-slow 18s linear infinite',
        breathe: 'breathe 8s ease-in-out infinite',
      },
      spacing: {
        4.5: '1.125rem',
        18: '4.5rem',
        22: '5.5rem',
        30: '7.5rem',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
