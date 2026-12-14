import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#06141B", // Deepest Navy-Black
          900: "#11212D", // Dark Slate Surface
          800: "#253745", // Muted Steel Border/Hover
          600: "#4A5C6A", // Slate Secondary Text/Icons
          400: "#9BA8AB", // Cool Silver-Grey Muted Text
          200: "#CCD0CF", // Soft Mist Light Background
        },
        brand: {
          blue: "#2563EB",
          teal: "#0F969C",
          emerald: "#10B981",
          rose: "#EF4444",
          amber: "#F59E0B",
          highlight: "#FEF08A",
        },
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        panel: "0 10px 30px -12px rgba(6, 20, 27, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
