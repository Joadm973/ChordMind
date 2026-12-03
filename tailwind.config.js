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
        canvas: '#181715',
        surface: '#25211d',
        raised: '#302a24',
        ink: '#f6eee3',
        muted: '#b9aea3',
        accent: '#f0a38b',
        success: '#8cd4ae',
        difficulty: '#ffb680'
      }
    }
  },
  plugins: []
}
