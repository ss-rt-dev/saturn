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
        background: "#000000",
        foreground: "#ffffff",
        muted: "#71767b",
        border: "#2f3336",
        primary: {
          DEFAULT: "#ffffff",
          hover: "#e7e9ea",
        },
        card: "#16181c",
        hover: "#080808",
        danger: "#f4212e",
        success: "#00ba7c",
      },
    },
  },
  plugins: [],
};
export default config;
