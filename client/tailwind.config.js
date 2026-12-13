/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', lg: '1.5rem' },
      screens: { '2xl': '1320px' },
    },
    extend: {
      colors: {
        brand: { DEFAULT: '#E51B2B', dark: '#C81020', soft: '#FDECEE' },
        ink: '#151515',
        muted: '#777777',
        surface: '#F5F6F9',
        line: '#E5E7EB',
        night: { DEFAULT: '#11151D', 800: '#171C25', 700: '#1F2530', 600: '#252A33' },
      },
      fontFamily: {
        sans: ['Vazirmatn', 'Tahoma', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,.04), 0 8px 24px -12px rgba(16,24,40,.12)',
        lift: '0 12px 32px -12px rgba(16,24,40,.24)',
        glow: '0 0 0 1px rgba(229,27,43,.25), 0 12px 32px -12px rgba(229,27,43,.45)',
      },
      keyframes: {
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-down': {
          '0%': { opacity: '0', transform: 'translateY(-6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pop: {
          '0%': { transform: 'scale(.85)' },
          '60%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in .3s ease-out both',
        'fade-up': 'fade-up .45s cubic-bezier(.22,1,.36,1) both',
        'slide-down': 'slide-down .18s ease-out both',
        pop: 'pop .3s ease-out both',
      },
    },
  },
  plugins: [],
};
