/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  important: '#root',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#114232',
          light: '#1c5e49',
          dark: '#0a2a20',
        },
        secondary: {
          DEFAULT: '#F7C566',
          light: '#fade9b',
          dark: '#c4953c',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
