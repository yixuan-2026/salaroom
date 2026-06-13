import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#5B5BF6",
          50:  "#EEEEFD",
          100: "#DBDBFB",
          200: "#B7B7F7",
          300: "#9393F3",
          400: "#6F6FF0",
          500: "#5B5BF6",
          600: "#4A4AE0",
          700: "#3A3ACA",
          800: "#2A2AB4",
          900: "#1A1A9E",
        },
        surface: {
          DEFAULT: "#F8F9FB",
          card:    "#FFFFFF",
        },
        text: {
          primary:   "#111827",
          secondary: "#6B7280",
          muted:     "#9CA3AF",
        },
        border: {
          DEFAULT: "#E5E7EB",
          light:   "#F3F4F6",
        },
      },
      borderRadius: {
        btn:    "12px",
        card:   "16px",
        modal:  "20px",
        video:  "20px",
      },
      fontFamily: {
        sans: [
          "Inter",
          "SF Pro Display",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      boxShadow: {
        soft:   "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.03)",
        card:   "0 4px 16px rgba(0,0,0,0.04), 0 1px 4px rgba(0,0,0,0.02)",
        modal:  "0 20px 60px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.04)",
        button: "0 2px 8px rgba(91,91,246,0.2)",
      },
      animation: {
        "fade-up":   "fadeUp 0.4s ease-out",
        "scale-in":  "scaleIn 0.2s ease-out",
        "slide-up":  "slideUp 0.3s ease-out",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%":   { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        slideUp: {
          "0%":   { transform: "translateY(100%)" },
          "100%": { transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
