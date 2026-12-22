/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F8F5EF',
        gold: '#C5A46D',
        maroon: '#542B36',
        beige: '#E9DFD1',
        charcoal: '#252525',
        'gold-dark': '#A8884F',
        'maroon-dark': '#3E1F28',
        'maroon-soft': '#7A5A62',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        brand: '0.34em',
        wide2: '0.18em',
        wide3: '0.24em',
      },
      maxWidth: { shell: '1400px' },
      transitionTimingFunction: {
        silk: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
      },
      keyframes: {
        drawRibbon: {
          '0%': { strokeDashoffset: '420', opacity: '0' },
          '30%': { opacity: '1' },
          '100%': { strokeDashoffset: '0', opacity: '1' },
        },
        riseIn: {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'none' },
        },
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slowZoom: { from: { transform: 'scale(1.06)' }, to: { transform: 'scale(1)' } },
      },
      animation: {
        drawRibbon: 'drawRibbon 1.6s cubic-bezier(0.22, 0.61, 0.36, 1) forwards',
        riseIn: 'riseIn 0.9s cubic-bezier(0.22, 0.61, 0.36, 1) forwards',
        fadeIn: 'fadeIn 1.2s ease forwards',
        slowZoom: 'slowZoom 12s cubic-bezier(0.22, 0.61, 0.36, 1) forwards',
      },
    },
  },
  plugins: [],
};
