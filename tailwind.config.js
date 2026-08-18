/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bgDark: "#0F1715",
        cardDark: "#18231F",
        primaryEmerald: "#10B981",
        accentEmerald: "#34D399",
        textMain: "#F0FDF4",
        textSecondary: "#A7B8B0",
        borderDark: "#26352F",
      },
    },
  },
  plugins: [],
}
