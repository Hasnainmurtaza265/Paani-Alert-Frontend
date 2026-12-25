/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
    './public/**/*.{html,js}'
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyanGlow: '#00f2ff',
        emeraldGlow: '#00f2a0',
        aquaGlow: '#72f7ff',
        dangerGlow: '#ff3b5c',
        amberGlow: '#ffc857',
        navy: { 950: '#02050c' }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif']
      }
    }
  },
  plugins: []
};
