import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#2563eb",
          600: "#1d4ed8",
          700: "#003781",
          800: "#002961",
          900: "#0b1a36",
          950: "#060f22",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 16px -4px rgba(15, 23, 42, 0.06)",
        "card-hover":
          "0 4px 12px -2px rgba(15, 23, 42, 0.06), 0 12px 28px -6px rgba(0, 55, 129, 0.12)",
        glow: "0 0 0 1px rgba(37, 99, 235, 0.15), 0 8px 24px -6px rgba(37, 99, 235, 0.25)",
      },
      backgroundImage: {
        "hero-gradient":
          "linear-gradient(135deg, #06132b 0%, #003781 52%, #1d4ed8 100%)",
        "subtle-grid":
          "radial-gradient(rgba(148, 163, 184, 0.18) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};

export default config;
