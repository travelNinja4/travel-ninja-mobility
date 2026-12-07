/**
 * Font family, weights, type scale, line heights and letter spacing from the TravelNinja design
 *
 */

// On Android a custom font ignores `fontWeight`, so each weight is its own family.
// Names match the keys exported by @expo-google-fonts/plus-jakarta-sans.
export const fontFamily = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
  extrabold: "PlusJakartaSans_800ExtraBold",
} as const;

export const fontWeight = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  extrabold: "800",
} as const;

export const fontSize = {
  xxs: 10,
  xs: 11,
  sm: 12,
  md: 13,
  base: 14,
  lg: 15,
  xl: 16,
  title: 17,
  "2xl": 18,
  "3xl": 20,
  "4xl": 22,
  "5xl": 24,
  "6xl": 28,
  display: 34,
} as const;

// React Native takes absolute line heights and letter spacing in points, not
// multipliers or em, so these are the CSS values resolved against their font size.
export const lineHeight = {
  h1: 32, // 1.15 × 28
  bubble: 20, // 1.4 × 14
  lead: 22, // 1.45 × 15
} as const;

export const letterSpacing = {
  splash: -1.36, // -0.04em × 34
  h1: -0.84, // -0.03em × 28
  brandName: -0.54, // -0.03em × 18
  topbarTitle: -0.34, // -0.02em × 17
  h2: -0.4, // -0.02em × 20
  h3: -0.16, // -0.01em × 16
  eyebrow: 0.96, // +0.08em × 12
} as const;

export const textStyles = {
  splashTitle: {
    fontFamily: fontFamily.extrabold,
    fontSize: fontSize.display,
    letterSpacing: letterSpacing.splash,
  },
  h1: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize["6xl"],
    lineHeight: lineHeight.h1,
    letterSpacing: letterSpacing.h1,
  },
  h2: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize["3xl"],
    letterSpacing: letterSpacing.h2,
  },
  h3: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xl,
    letterSpacing: letterSpacing.h3,
  },
  topbarTitle: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.title,
    letterSpacing: letterSpacing.topbarTitle,
  },
  brandName: {
    fontFamily: fontFamily.extrabold,
    fontSize: fontSize["2xl"],
    letterSpacing: letterSpacing.brandName,
  },
  lead: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lead,
  },
  body: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.base,
  },
  muted: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.md,
  },
  button: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
  },
  buttonSm: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.md,
  },
  label: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.md,
  },
  meta: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.sm,
  },
  eyebrow: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.sm,
    letterSpacing: letterSpacing.eyebrow,
    textTransform: "uppercase",
  },
  badge: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xs,
  },
  tab: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxs,
  },
} as const;
