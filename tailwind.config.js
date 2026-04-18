/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        biology: {
          dark: '#030712',
          card: '#111827',
          cyan: '#06b6d4',
          magenta: '#d946ef',
          blue: '#3b82f6'
        }
      }
    },
  },
  plugins: [],
}
