import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "hsl(var(--ink) / <alpha-value>)",
        bone: "hsl(var(--bone) / <alpha-value>)",
        gold: {
          DEFAULT: "hsl(var(--gold) / <alpha-value>)",
          soft: "hsl(var(--gold-soft) / <alpha-value>)",
        },
      },
      fontFamily: {
        display: ["var(--font-montserrat)", "ui-sans-serif", "system-ui"],
      },
      letterSpacing: {
        "ascend": "0.42em",
        "subtitle": "0.62em",
        "tagline": "0.32em",
      },
      animation: {
        "scroll-pulse": "scroll-pulse 2.4s ease-in-out infinite",
      },
      keyframes: {
        "scroll-pulse": {
          "0%, 100%": { transform: "translateY(0)", opacity: "0.4" },
          "50%": { transform: "translateY(8px)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
