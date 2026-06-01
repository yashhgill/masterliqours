/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Base — jet black + off-whites
        black:    '#0a0a0a',
        darkgray: '#111111',
        surface:  '#1a1a1a',
        border:   '#2a2a2a',
        muted:    '#666666',
        white:    '#f5f5f5',

        // Neon party accents
        neon: {
          pink:   '#ff2d78',
          cyan:   '#00f5ff',
          green:  '#39ff14',
          yellow: '#fff01f',
          purple: '#bf5fff',
          orange: '#ff6b1a',
        },
      },
      fontFamily: {
        display: ['"Orbitron"', 'monospace'],
        body:    ['"DM Sans"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'neon-pink':   '0 0 20px rgba(255,45,120,0.4)',
        'neon-cyan':   '0 0 20px rgba(0,245,255,0.4)',
        'neon-green':  '0 0 20px rgba(57,255,20,0.4)',
        'neon-yellow': '0 0 20px rgba(255,240,31,0.4)',
        'neon-purple': '0 0 20px rgba(191,95,255,0.4)',
      },
      animation: {
        'pulse-neon': 'pulseNeon 2s ease-in-out infinite',
        'slide-up':   'slideUp 0.4s ease-out',
        'fade-in':    'fadeIn 0.3s ease-out',
      },
      keyframes: {
        pulseNeon: {
          '0%, 100%': { opacity: 1 },
          '50%':      { opacity: 0.6 },
        },
        slideUp: {
          from: { transform: 'translateY(16px)', opacity: 0 },
          to:   { transform: 'translateY(0)',    opacity: 1 },
        },
        fadeIn: {
          from: { opacity: 0 },
          to:   { opacity: 1 },
        },
      },
      backgroundImage: {
        'grid-dark': 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
    },
  },
  plugins: [],
}
