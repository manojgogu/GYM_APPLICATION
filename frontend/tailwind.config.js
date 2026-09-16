/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dce7fd',
          200: '#c1d6fc',
          300: '#96bbfa',
          400: '#6494f5',
          500: '#3f6ef0',
          600: '#2c4fe5',
          700: '#243cd2',
          800: '#2333aa',
          900: '#223086',
          950: '#192052',
        },
        night: {
          950: '#05060f',
          900: '#0a0b1a',
          850: '#0e1024',
          800: '#131531',
          700: '#1b1e42',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        display: ['Sora', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(0 0 0 / 0.08), 0 1px 3px 0 rgb(0 0 0 / 0.1)',
        popover: '0 10px 30px -4px rgb(0 0 0 / 0.25)',
        glow: '0 0 24px -4px rgb(99 102 241 / 0.55)',
        'glow-cyan': '0 0 24px -4px rgb(34 211 238 / 0.55)',
        'glow-brand': '0 0 30px -6px rgb(63 110 240 / 0.7)',
        'card-float': '0 24px 48px -12px rgb(5 6 15 / 0.45)',
        'neon-inset': 'inset 0 1px 0 0 rgb(255 255 255 / 0.06)',
      },
      backgroundImage: {
        'gym-gradient':
          'linear-gradient(135deg, #3f6ef0 0%, #8b5cf6 45%, #22d3ee 100%)',
        'gym-gradient-soft':
          'linear-gradient(135deg, rgba(63,110,240,0.16) 0%, rgba(139,92,246,0.16) 45%, rgba(34,211,238,0.16) 100%)',
        'gym-text':
          'linear-gradient(120deg, #60a5fa 0%, #a78bfa 40%, #22d3ee 100%)',
        'night-radial':
          'radial-gradient(1200px 800px at 80% -10%, #1e2135 0%, #0a0b1a 50%, #05060f 100%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(18px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-18px)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px) rotate(var(--float-rotate, 0deg))' },
          '50%': { transform: 'translateY(-28px) rotate(calc(var(--float-rotate, 0deg) + 3deg))' },
        },
        'gradient-x': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'aurora-1': {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(60px, -40px) scale(1.15)' },
        },
        'aurora-2': {
          '0%, 100%': { transform: 'translate(0, 0) scale(1.1)' },
          '50%': { transform: 'translate(-50px, 30px) scale(0.92)' },
        },
        'aurora-3': {
          '0%, 100%': { transform: 'translate(0, 0) scale(0.95)' },
          '50%': { transform: 'translate(40px, 40px) scale(1.2)' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
        shine: {
          '0%': { transform: 'translateX(-150%) skewX(-20deg)' },
          '100%': { transform: 'translateX(250%) skewX(-20deg)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.55', filter: 'brightness(1)' },
          '50%': { opacity: '1', filter: 'brightness(1.35)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.5s ease both',
        'scale-in': 'scale-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) both',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float-slow 9s ease-in-out infinite',
        'gradient-x': 'gradient-x 6s ease infinite',
        'aurora-1': 'aurora-1 16s ease-in-out infinite',
        'aurora-2': 'aurora-2 20s ease-in-out infinite',
        'aurora-3': 'aurora-3 24s ease-in-out infinite',
        'spin-slow': 'spin-slow 14s linear infinite',
        shine: 'shine 2.5s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 4s ease-in-out infinite',
        wiggle: 'wiggle 1.2s ease-in-out infinite',
      },
      spacing: {
        4.5: '1.125rem',
        18: '4.5rem',
      },
      perspective: {
        800: '800px',
        1000: '1000px',
        1200: '1200px',
      },
      transformStyle: {
        '3d': 'preserve-3d',
        flat: 'flat',
      },
      backfaceVisibility: {
        hidden: 'hidden',
      },
    },
  },
  plugins: [],
};