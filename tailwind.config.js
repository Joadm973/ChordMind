/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      fontFamily: {
        display: [
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'system-ui',
          'sans-serif'
        ]
      },
      colors: {
        canvas: '#141516',
        surface: '#202224',
        raised: '#292b2d',
        ink: '#f5f1e9',
        muted: '#b8b8b2',
        accent: '#ff927d',
        success: '#8cd4ae',
        difficulty: '#ffb680'
      }
    }
  },
  plugins: []
}
