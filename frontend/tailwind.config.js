/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#14213D',
          light: '#1F3158',
          dark: '#0C1528',
        },
        lavender: {
          DEFAULT: '#E8E4F8',
          soft: '#F3F0FC',
          deep: '#C9BFEF',
        },
        calmBlue: {
          DEFAULT: '#A8DADC',
          soft: '#E3F4F5',
          deep: '#5AA9AD',
        },
        cream: {
          DEFAULT: '#F8F5EF',
          warm: '#F1ECE1',
        },
        softGreen: {
          DEFAULT: '#CDE8D5',
          soft: '#EBF7EE',
          deep: '#5FA777',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Fraunces"', 'Georgia', 'serif'],
      },
      opacity: {
        6: '0.06',
        8: '0.08',
        12: '0.12',
        68: '0.68',
        72: '0.72',
      },
      boxShadow: {
        soft: '0 8px 30px rgba(20, 33, 61, 0.05)',
        card: '0 2px 14px rgba(20, 33, 61, 0.04)',
        glow: '0 12px 36px rgba(168, 218, 220, 0.25)',
      },
      animation: {
        'float-slow': 'floatSlow 8s ease-in-out infinite',
        'fade-in': 'fadeIn 0.35s ease-out forwards',
        'slide-up': 'slideUp 0.4s ease-out forwards',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
