/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#070707',
        ember: '#ff7a1a',
        coal: '#111113'
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(255,122,26,0.22), 0 18px 55px rgba(0,0,0,0.38)'
      },
      animation: {
        'fade-in': 'fadeIn 180ms ease-out'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        }
      }
    }
  },
  plugins: []
};
