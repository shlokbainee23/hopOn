/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#ff9a4d",
          500: "#FF6A1A",
          600: "#e8680f",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        hopon: {
          bg: "var(--color-bg)",
          surface: "var(--color-surface)",
          elevated: "var(--color-elevated)",
          primary: "var(--color-primary)",
          "primary-hover": "var(--color-primary-hover)",
          success: "var(--color-success)",
          "text-primary": "var(--color-text-primary)",
          "text-secondary": "var(--color-text-secondary)",
          "text-muted": "var(--color-text-muted)",
          border: "var(--color-border)",
          "border-accent": "var(--color-border-accent-subtle)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Inter", "system-ui", "sans-serif"],
        syne: ["Syne", "system-ui", "sans-serif"],
        dm: ["DM Sans", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        /* Landing deck tokens (inherit --color-* from .hopon-landing-master) */
        "hopon-cta": "0 8px 30px rgba(255, 106, 26, 0.35)",
        "hopon-cta-lg": "0 14px 44px rgba(255, 106, 26, 0.42)",
        "glow-brand": "0 0 28px -6px rgba(255, 106, 26, 0.4)",
        "glow-brand-lg": "0 8px 44px -10px rgba(255, 106, 26, 0.45)",
        glass: "0 8px 32px -8px rgba(0, 0, 0, 0.45)",
      },
    },
  },
  plugins: [],
};
