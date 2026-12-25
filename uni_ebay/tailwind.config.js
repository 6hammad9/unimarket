export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // The same colours as in src/index.css
      colors: {
        brand: {
          50: '#F3F7F5',
          100: '#DCE5E2',
          400: '#2DD4BF',
          500: '#566965',
          700: '#0F766E',
          900: '#0D3D3A',
        },
      },
      fontFamily: {
        sans: ['"DM Sans Variable"', 'sans-serif'],
      },
    },
  },
  plugins: []
}
