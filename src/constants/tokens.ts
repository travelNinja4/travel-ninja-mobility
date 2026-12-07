/**
 * TravelNinja Traveler App design tokens, mirroring css/tokens.css with the same token names
 *
 */

// Keys are the CSS custom property names without the leading `--`.
// px values are plain numbers, durations are milliseconds, and `ease` is the
// cubic-bezier control points (pass to Reanimated's Easing.bezier(...)).
export const tokens = {
  "color-scheme": "light",

  "color-bg": "#f4f5f1",
  "color-surface": "#ffffff",
  "color-surface-raised": "#ffffff",
  "color-surface-muted": "#eceee8",
  "color-surface-sage": "#eaf1eb",

  "color-text": "#1c221e",
  "color-text-secondary": "#5f675f",
  "color-text-muted": "#7a827a",
  "color-text-inverse": "#ffffff",
  "color-text-on-media": "#ffffff",

  "color-border": "#e3e5df",
  "color-border-strong": "#cfd3c8",

  "color-brand": "#245c46",
  "color-brand-hover": "#1c4a38",
  "color-brand-soft": "#eaf1eb",
  "color-brand-mist": "#d4e3d7",
  "color-on-brand": "#ffffff",

  "color-accent": "#c4a35a",
  "color-rating": "#b8892e",
  "color-success": "#2f6b4f",
  "color-success-bg": "#e8f3ec",
  "color-warning": "#b7791f",
  "color-warning-bg": "#f8f1e3",
  "color-danger": "#a94442",
  "color-danger-bg": "#f8eaea",

  // CSS box-shadow strings, accepted by React Native's `boxShadow` style prop.
  "shadow-sm": "0 1px 2px rgba(28, 34, 30, 0.06)",
  "shadow-md": "0 8px 24px rgba(28, 34, 30, 0.08)",
  "shadow-lg": "0 16px 40px rgba(28, 34, 30, 0.12)",

  "radius-sm": 8,
  "radius-md": 12,
  "radius-lg": 18,
  "radius-xl": 24,
  "radius-full": 999,

  "space-1": 4,
  "space-2": 8,
  "space-3": 12,
  "space-4": 16,
  "space-5": 20,
  "space-6": 24,
  "space-7": 32,
  "space-8": 40,
  "space-9": 48,

  // CSS uses "Plus Jakarta Sans", system-ui, sans-serif. React Native needs the
  // loaded font's name, so these point at the regular weight; see typography.ts
  // for the per-weight families.
  font: "PlusJakartaSans_400Regular",
  "font-display": "PlusJakartaSans_400Regular",

  "phone-w": 390,
  "safe-bottom": 20,
  "nav-h": 64,
  "top-h": 56,

  ease: [0.22, 1, 0.36, 1],
  dur: 220,

  // Not in tokens.css: values app.css writes out directly, named to match.
  "color-brand-deep": "#163b2d",
  "color-media-placeholder": "#c5cec4",
  "color-focus-ring": "rgba(36, 92, 70, 0.15)",
  "color-brand-glow": "rgba(36, 92, 70, 0.35)",

  // Translucent white, used over the splash, media and floating bars
  "color-white-12": "rgba(255, 255, 255, 0.12)",
  "color-white-18": "rgba(255, 255, 255, 0.18)",
  "color-white-45": "rgba(255, 255, 255, 0.45)",
  "color-white-94": "rgba(255, 255, 255, 0.94)",
  "color-white-96": "rgba(255, 255, 255, 0.96)",

  // Stops and locations line up index-for-index (expo-linear-gradient's colors/locations).
  "gradient-gallery-overlay": {
    colors: ["rgba(16, 24, 18, 0.25)", "rgba(16, 24, 18, 0.05)", "rgba(16, 24, 18, 0.55)"],
    locations: [0, 0.4, 1],
  },
  "gradient-hero-overlay": {
    colors: ["rgba(16, 24, 18, 0.15)", "rgba(16, 24, 18, 0.55)", "rgba(16, 24, 18, 0.92)"],
    locations: [0, 0.55, 1],
  },
  // CSS: linear-gradient(165deg, ...), with color-brand-glow as a radial at 30% 20% on top.
  "gradient-splash": {
    colors: ["#163b2d", "#245c46", "#1c221e"],
    locations: [0, 0.48, 1],
    angle: 165,
  },
} as const;
