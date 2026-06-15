/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}", "./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: '#F9F8F6',
        card: '#F5F3ED',
        text: '#111111',
        primary: '#1A1A1A',
        accent: '#CBA258'
      },
      fontFamily: {
        serif: ['PlayfairDisplay-Regular', 'serif'],
        serifItalic: ['PlayfairDisplay-Italic', 'serif'],
        sans: ['Inter-Regular', 'sans-serif'],
        sansBold: ['Inter-Bold', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
