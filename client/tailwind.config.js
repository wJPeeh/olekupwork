/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Palette from the reference design.
        sidebar: '#1a1a1a',
        'sidebar-hover': '#262626',
        gold: '#c9a84c',
        'gold-dark': '#b3923c',
        cream: '#f5f0e8',
        'cream-card': '#fffdf8',
        ink: '#1a1a1a',
        muted: '#8a8378',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
