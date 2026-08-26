/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primaryBlue: "#2563EB",
        accentGreen: "#84CC16",
        glowCyan: "#38BDF8",
        bgLight: "#F8FAFC",
        cardLight: "#FFFFFF",
        borderLight: "#E2E8F0",
        textNavy: "#0F172A",
        textSlate: "#64748B",
        bgDark: "#0F172A",
        cardDark: "#FFFFFF",
        primaryEmerald: "#2563EB",
        accentEmerald: "#84CC16",
        textMain: "#0F172A",
        textSecondary: "#64748B",
        borderDark: "#E2E8F0",
      },
    },
  },
  plugins: [],
}
