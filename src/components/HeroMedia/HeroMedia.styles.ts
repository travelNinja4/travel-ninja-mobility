/**
 * ------------------------------------------------------
 * Styles specific to the HeroMedia component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

const overlay = tokens["gradient-hero-overlay"];
const overlayStops = overlay.colors
  .map((color, i) => `${color} ${overlay.locations[i] * 100}%`)
  .join(", ");

export const styles = StyleSheet.create({
  container: {
    justifyContent: "flex-end",
    overflow: "hidden",
    // Shown until the photo arrives.
    backgroundColor: tokens["color-media-placeholder"],
  },
  // Drawn natively by `backgroundImage`, same as the splash, so no gradient library.
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundImage: `linear-gradient(180deg, ${overlayStops})`,
  },
  copy: {
    paddingHorizontal: tokens["space-5"],
    paddingBottom: tokens["space-6"],
    gap: tokens["space-2"],
  },
  eyebrow: {
    ...textStyles.eyebrow,
    color: tokens["color-white-94"],
  },
  title: {
    ...textStyles.h1,
    color: tokens["color-text-on-media"],
  },
});
