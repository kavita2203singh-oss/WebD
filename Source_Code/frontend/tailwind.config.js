/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        devDark: {
          900: '#0d1117',
          800: '#161b22',
          700: '#21262d',
          600: '#30363d',
          500: '#484f58',
          100: '#f0f6fc',
          200: '#c9d1d9',
          300: '#8b949e'
        },
        devAccent: {
          DEFAULT: '#38bdf8',
          hover: '#0ea5e9'
        }
      }
    },
  },
  plugins: [],
}
