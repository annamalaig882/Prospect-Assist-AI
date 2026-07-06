/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        idbi: {
          navy: "#073b75",
          blue: "#0a6fd8",
          sky: "#e8f4ff",
          gold: "#f3b233",
          ink: "#132238"
        }
      },
      boxShadow: { soft: "0 18px 60px rgba(7, 59, 117, 0.12)" }
    }
  },
  plugins: []
};
