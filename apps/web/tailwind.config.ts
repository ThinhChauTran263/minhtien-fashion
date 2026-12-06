import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Parisian Maison Dual-Theme tokens
        canvas: "rgb(var(--rgb-canvas) / <alpha-value>)",
        elevated: "rgb(var(--rgb-elevated) / <alpha-value>)",
        surface: {
          DEFAULT: "rgb(var(--rgb-surface) / <alpha-value>)",
          secondary: "rgb(var(--rgb-canvas) / <alpha-value>)",
          tertiary: "rgb(var(--rgb-elevated) / <alpha-value>)",
        },
        subtle: "rgb(var(--rgb-subtle) / <alpha-value>)",

        fg: {
          DEFAULT: "rgb(var(--rgb-fg) / <alpha-value>)",
          secondary: "rgb(var(--rgb-fg-secondary) / <alpha-value>)",
          muted: "rgb(var(--rgb-fg-muted) / <alpha-value>)",
        },

        cta: {
          DEFAULT: "rgb(var(--rgb-cta) / <alpha-value>)",
          fg: "rgb(var(--rgb-cta-fg) / <alpha-value>)",
        },

        bronze: {
          DEFAULT: "rgb(var(--rgb-accent) / <alpha-value>)",
          bright: "rgb(var(--rgb-accent-bright) / <alpha-value>)",
          deep: "rgb(var(--rgb-accent-deep) / <alpha-value>)",
        },
        "on-accent": "rgb(var(--rgb-on-accent) / <alpha-value>)",

        line: "var(--border-line)",
        "line-strong": "var(--border-strong)",
        tint: "var(--tint-hover)",

        // Semantic aliases mapped cleanly to Maison tokens
        obsidian: "rgb(var(--rgb-canvas) / <alpha-value>)",
        card: "rgb(var(--rgb-surface) / <alpha-value>)",
        alabaster: "#FAF9F6",
        ivory: "rgb(var(--rgb-fg) / <alpha-value>)",
        secondary: "rgb(var(--rgb-fg-secondary) / <alpha-value>)",
        mute: "rgb(var(--rgb-fg-muted) / <alpha-value>)",
        champagne: {
          DEFAULT: "rgb(var(--rgb-accent) / <alpha-value>)",
          bright: "rgb(var(--rgb-accent-bright) / <alpha-value>)",
          deep: "rgb(var(--rgb-accent-deep) / <alpha-value>)",
        },
        "on-champagne": "rgb(var(--rgb-on-accent) / <alpha-value>)",
        vermilion: {
          DEFAULT: "rgb(var(--rgb-accent) / <alpha-value>)",
          bright: "rgb(var(--rgb-accent-bright) / <alpha-value>)",
          deep: "rgb(var(--rgb-accent-deep) / <alpha-value>)",
        },
        ice: "rgb(var(--rgb-ice) / <alpha-value>)",

        accent: {
          DEFAULT: "rgb(var(--rgb-accent) / <alpha-value>)",
          50: "#FAF8F4",
          100: "#F2EDE3",
          200: "#E2D8C4",
          300: "#C5B392",
          400: "rgb(var(--rgb-accent) / <alpha-value>)",
          500: "rgb(var(--rgb-accent-deep) / <alpha-value>)",
          600: "#544730",
        },

        primary: {
          DEFAULT: "rgb(var(--rgb-fg) / <alpha-value>)",
          50: "rgb(var(--rgb-subtle) / <alpha-value>)",
          100: "rgb(var(--rgb-elevated) / <alpha-value>)",
          200: "rgb(var(--rgb-subtle) / <alpha-value>)",
          300: "rgb(var(--rgb-fg-muted) / <alpha-value>)",
          400: "rgb(var(--rgb-fg-muted) / <alpha-value>)",
          500: "rgb(var(--rgb-fg-secondary) / <alpha-value>)",
          600: "rgb(var(--rgb-fg-secondary) / <alpha-value>)",
          700: "rgb(var(--rgb-fg) / <alpha-value>)",
          800: "rgb(var(--rgb-fg) / <alpha-value>)",
          900: "rgb(var(--rgb-fg) / <alpha-value>)",
          950: "rgb(var(--rgb-canvas) / <alpha-value>)",
        },

        success: {
          DEFAULT: "#16A34A",
          light: "rgba(22, 163, 74, 0.10)",
        },
        error: {
          DEFAULT: "#B91C1C",
          light: "rgba(185, 28, 28, 0.10)",
        },
        warning: {
          DEFAULT: "#B45309",
          light: "rgba(180, 83, 9, 0.10)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
      fontSize: {
        "display-xl": [
          "clamp(2.75rem, 6vw, 5.25rem)",
          { lineHeight: "0.96", letterSpacing: "-0.025em", fontWeight: "500" },
        ],
        "display-lg": [
          "clamp(2.25rem, 4.5vw, 3.75rem)",
          { lineHeight: "1.02", letterSpacing: "-0.02em", fontWeight: "500" },
        ],
        "display-md": [
          "clamp(1.75rem, 3vw, 2.5rem)",
          { lineHeight: "1.08", letterSpacing: "-0.015em", fontWeight: "500" },
        ],
        "heading-lg": ["1.5rem", { lineHeight: "1.25", letterSpacing: "-0.01em", fontWeight: "500" }],
        "heading-md": ["1.25rem", { lineHeight: "1.35", letterSpacing: "-0.01em", fontWeight: "500" }],
        "heading-sm": ["1.0625rem", { lineHeight: "1.4", letterSpacing: "-0.005em", fontWeight: "500" }],
        "body-lg": ["1.125rem", { lineHeight: "1.6", letterSpacing: "-0.01em" }],
        "body-md": ["1rem", { lineHeight: "1.6", letterSpacing: "-0.005em" }],
        "body-sm": ["0.875rem", { lineHeight: "1.55" }],
        caption: ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.02em" }],
        overline: ["0.6875rem", { lineHeight: "1.4", letterSpacing: "0.2em", fontWeight: "500" }],
      },
      spacing: {
        "section-y": "6rem",
        "section-y-sm": "3.5rem",
        "container-x": "1.5rem",
        "card-p": "1.5rem",
        "card-p-sm": "1rem",
      },
      maxWidth: {
        content: "1280px",
        narrow: "768px",
        wide: "1440px",
      },
      boxShadow: {
        card: "none",
        "card-hover": "0 12px 32px -18px rgba(10, 10, 11, 0.16)",
        elevated: "0 20px 48px -18px rgba(10, 10, 11, 0.22)",
        glass: "none",
        champagne: "none",
      },
      borderRadius: {
        card: "2px",
        button: "2px",
        input: "2px",
        badge: "2px",
        chip: "2px",
      },
      transitionTimingFunction: {
        "out-ui": "cubic-bezier(0.23, 1, 0.32, 1)",
        editorial: "cubic-bezier(0.16, 1, 0.3, 1)",
        drawer: "cubic-bezier(0.32, 0.72, 0, 1)",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          from: { opacity: "0", transform: "scale(0.95)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        fadeIn: "fadeIn 180ms cubic-bezier(0.23, 1, 0.32, 1) both",
        slideUp: "slideUp 260ms cubic-bezier(0.16, 1, 0.3, 1) both",
        scaleIn: "scaleIn 200ms cubic-bezier(0.23, 1, 0.32, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
