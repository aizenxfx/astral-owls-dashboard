import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Astral Owls Brand Palette
        "space-black": "#040608",
        "space-dark": "#080c14",
        "navy-deep": "#0a0f1e",
        "navy-panel": "#0d1428",
        "navy-card": "#111827",
        "navy-border": "#1a2540",
        "blue-cosmic": "#1e3a8a",
        "blue-bright": "#3b82f6",
        "blue-glow": "#60a5fa",
        "cyan-accent": "#22d3ee",
        "cyan-glow": "#06b6d4",
        "purple-neon": "#a855f7",
        "purple-deep": "#7c3aed",
        "purple-glow": "#c084fc",
        "silver-muted": "#94a3b8",
        "silver-light": "#cbd5e1",
        "green-success": "#10b981",
        "green-glow": "#34d399",
        "red-danger": "#ef4444",
        "red-glow": "#f87171",
        "orange-warn": "#f59e0b",
        "orange-glow": "#fbbf24",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
      backgroundImage: {
        "cosmic-gradient":
          "radial-gradient(ellipse at top, #0d1428 0%, #040608 60%)",
        "blue-gradient":
          "linear-gradient(135deg, #1e3a8a 0%, #7c3aed 100%)",
        "card-gradient":
          "linear-gradient(145deg, rgba(13,20,40,0.9) 0%, rgba(8,12,20,0.95) 100%)",
        "glow-blue":
          "radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)",
        "glow-purple":
          "radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)",
      },
      boxShadow: {
        "glow-blue": "0 0 20px rgba(59,130,246,0.3)",
        "glow-cyan": "0 0 20px rgba(34,211,238,0.3)",
        "glow-purple": "0 0 20px rgba(168,85,247,0.3)",
        "glow-green": "0 0 16px rgba(16,185,129,0.3)",
        "glow-red": "0 0 16px rgba(239,68,68,0.3)",
        "card": "0 4px 24px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-slow": "spin 8s linear infinite",
        "float": "float 6s ease-in-out infinite",
        "glow-pulse": "glow-pulse 2s ease-in-out infinite",
        "slide-in": "slideIn 0.3s ease-out",
        "fade-in": "fadeIn 0.4s ease-out",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        "glow-pulse": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
        slideIn: {
          from: { transform: "translateX(-10px)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        fadeIn: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      borderRadius: {
        "xl2": "1rem",
        "xl3": "1.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
