/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        void: "#0d0d0d",
        panel: "#121212",
        muted: "#a0a0a0",
        neon: "#00e676",
        neonSoft: "#00ff88",
        line: "rgba(255,255,255,0.08)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        neon: "0 0 0 1px rgba(0, 230, 118, 0.4), 0 10px 30px rgba(0, 230, 118, 0.12)",
        card: "0 20px 60px rgba(0, 0, 0, 0.35)",
      },
      animation: {
        pulseGlow: "pulseGlow 2.4s ease-in-out infinite",
        rise: "rise 0.35s ease-out",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 1px rgba(0,230,118,0.18), 0 0 0 rgba(0,230,118,0.2)" },
          "50%": { boxShadow: "0 0 0 1px rgba(0,230,118,0.45), 0 0 24px rgba(0,230,118,0.18)" },
        },
        rise: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      backgroundImage: {
        grid: "radial-gradient(circle at top, rgba(0,230,118,0.14), transparent 30%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "auto, 36px 36px, 36px 36px",
      },
    },
  },
  plugins: [],
};
