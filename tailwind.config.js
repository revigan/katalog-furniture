/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "#FAF9F6",
        foreground: "#292929",
        primary: {
          DEFAULT: "#D8C3A5",
          foreground: "#292929",
        },
        secondary: {
          DEFAULT: "#F5F1E9",
          foreground: "#292929",
        },
        accent: {
          DEFAULT: "#9B8065",
          foreground: "#FAF9F6",
        },
        muted: {
          DEFAULT: "#EFEAE1",
          foreground: "#6B645C",
        },
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#292929",
        },
        destructive: {
          DEFAULT: "#B94A48",
          foreground: "#FAF9F6",
        },
        brand: {
          beige: "#D8C3A5",
          cream: "#F5F1E9",
          offwhite: "#FAF9F6",
          charcoal: "#292929",
          brown: "#9B8065",
          "brown-dark": "#7E664F",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.375rem",
      },
      boxShadow: {
        soft: "0 8px 30px -12px rgba(41, 41, 41, 0.08)",
        card: "0 4px 20px -6px rgba(41, 41, 41, 0.06)",
      },
    },
  },
  plugins: [],
};
