/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        himilo: {
          950: '#22070c', // deepest wine-black, page background / sidebar base
          900: '#3a0e16',
          800: '#551723',
          700: '#6f2230',
          600: '#7f2b39',
          500: '#933a3a', // primary brand red, headers/accents
          400: '#a8535a',
        },
        sky: {
          DEFAULT: '#2f9bde', // accent, buttons, active nav, links
          50: '#eaf6fd',
          100: '#cfe9f9',
          400: '#57addf',
          500: '#2f9bde',
          600: '#227fb8',
          700: '#1c6592',
        },
      },
      fontFamily: {
        display: ['Oswald', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(34,7,12,0.06), 0 4px 16px rgba(34,7,12,0.06)',
      },
      borderRadius: {
        card: '1rem',
      },
    },
  },
  plugins: [],
}
