/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        emmf: {
          indigo: '#2E3192',
          purple: '#5B2C8E',
          magenta: '#C2185B',
          pink: '#E91E63',
          coral: '#F25C3B',
          plum: '#141124',
          plumLight: '#1E1936',
          offwhite: '#FAF8FC',
          lavender: '#F1ECF9',
        },
      },
      fontFamily: {
        display: ['Montserrat', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'Montserrat', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 10px 35px -5px rgba(233, 30, 99, 0.35)',
        'glow-coral': '0 10px 30px -5px rgba(242, 92, 59, 0.4)',
        card: '0 10px 30px -12px rgba(20, 17, 36, 0.14)',
      },
      backgroundImage: {
        'emmf-hero':
          'linear-gradient(135deg, #2E3192 0%, #5B2C8E 42%, #C2185B 78%, #E91E63 100%)',
        'emmf-cta':
          'linear-gradient(135deg, #E91E63 0%, #F25C3B 100%)',
        'emmf-plum':
          'linear-gradient(180deg, #141124 0%, #1C1633 100%)',
      },
    },
  },
  plugins: [],
};
