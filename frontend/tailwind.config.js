/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#060B14",
        panel: "#0D1524",
        panelHover: "#131E33",
        borderSubtle: "#1E293B",
        cyanAccent: "#06B6D4",
        tealAccent: "#14B8A6",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
    },
  },
  plugins: [],
};
