import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ["var(--font-heading)", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        body: ["var(--font-body)", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
      },
      colors: {
        canvas: "#000000",
        surface: "#07090F",
        crimson: {
          DEFAULT: "#FE0345",
          hi: "#FF0044",
          soft: "#FF3B6B",
        },
        glass: {
          cobalt: "#1E6BFF",
          cyan: "#64D2FF",
          ice: "#5AC8FA",
        },
        ink: {
          primary: "#F5F5F7",
          secondary: "#8E8E93",
          muted: "#8E8E93",
        },
      },
      letterSpacing: {
        display: "-0.04em",
      },
    },
  },
  plugins: [],
} satisfies Config;
