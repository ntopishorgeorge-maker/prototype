/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        alabaster: '#FAF9F6',
        ivory: '#F3F1EC',
        hairline: '#E5E0D8',
        obsidian: '#141413',
        taupe: '#6E6A63',
        champagne: '#B89F7D',
        espresso: '#2C2520',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: { DEFAULT: '2px' },
      transitionTimingFunction: { couture: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
};
