import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#1c1720", soft: "#4a4352", mute: "#7a7283" },
        paper: { DEFAULT: "#faf8f6", card: "#ffffff", line: "#ebe6e2" },
        rose: { 50: "#fdf2f4", 100: "#fbe4e8", 200: "#f5c4cd", 500: "#c43a59", 600: "#a8213f", 700: "#8b1832", 900: "#4a0c1a" },
        gold: { 300: "#ecd29a", 500: "#c9a24a", 700: "#8f6d22" },
      },
      fontFamily: {
        sans: ["'Be Vietnam Pro'", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        display: ["'Playfair Display'", "Georgia", "serif"],
        script: ["'Great Vibes'", "cursive"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(28,23,32,.04), 0 8px 24px -8px rgba(28,23,32,.12)",
        lift: "0 24px 60px -20px rgba(74,12,26,.35)",
      },
      borderRadius: { xl2: "1.25rem" },
    },
  },
  plugins: [],
};
export default config;
