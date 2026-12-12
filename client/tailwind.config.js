/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { royal: '#1E0538', plum: '#2B0B4F', violet: '#4B1B8C', gold: '#D4AF37', ivory: '#FAF8F5', mist: '#CBBDE0' },
      fontFamily: {
        display: ['"Playfair Display"', '"Noto Sans Kannada"', '"Noto Sans Devanagari"', 'serif'],
        body: ['Nunito', '"Noto Sans Kannada"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif']
      },
      boxShadow: { glow: '0 0 22px rgba(212,175,55,.3)', glowlg: '0 0 38px rgba(212,175,55,.55)' },
      keyframes: { spin: { to: { transform: 'rotate(360deg)' } }, shimmer: { '100%': { transform: 'translateX(100%)' } } },
      animation: { 'spin-slow': 'spin 70s linear infinite', 'spin-rev': 'spin 45s linear infinite reverse' }
    }
  },
  plugins: []
};
