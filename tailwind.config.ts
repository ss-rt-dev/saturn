import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#09090b",
        foreground: "#fafafa",
        muted: {
          DEFAULT: "#a1a1aa",
          foreground: "#71717a",
        },
        border: "#27272a",
        primary: {
          DEFAULT: "#f59e0b",
          hover: "#fbbf24",
          foreground: "#09090b",
        },
        card: "#18181b",
        surface: "#0c0c0e",
        hover: "#1c1c1f",
        danger: "#ef4444",
        success: "#22c55e",
        ring: "#f59e0b",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        soft: "0 0 0 1px rgba(255,255,255,0.04), 0 8px 24px rgba(0,0,0,0.4)",
        glow: "0 0 24px rgba(245,158,11,0.15)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
      },
    },
  },
  plugins: [],
};
export default config;
