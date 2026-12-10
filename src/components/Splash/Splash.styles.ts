/**
 * ------------------------------------------------------
 * Styles specific to the Splash component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

const splash = tokens["gradient-splash"];
const linearStops = splash.colors
  .map((color, i) => `${color} ${splash.locations[i] * 100}%`)
  .join(", ");

// Drawn natively by React Native's `backgroundImage`, so no gradient library or
// extra view layers are needed. The radial glow sits on top of the base gradient.
const background =
  `radial-gradient(circle at 30% 20%, ${tokens["color-brand-glow"]}, transparent 60%), ` +
  `linear-gradient(${splash.angle}deg, ${linearStops})`;

export const MARK_SIZE = 64;
export const MARK_ICON_SIZE = 32;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens["space-6"],
    // Matches the native splash background, so the hand-off doesn't flash.
    backgroundColor: tokens["color-brand-deep"],
    backgroundImage: background,
  },
  mark: {
    width: MARK_SIZE,
    height: MARK_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens["radius-lg"],
    borderCurve: "continuous",
    backgroundColor: tokens["color-white-12"],
    marginBottom: tokens["space-5"],
  },
  title: {
    ...textStyles.splashTitle,
    color: tokens["color-text-on-media"],
  },
  tagline: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.base,
    color: tokens["color-white-94"],
    marginTop: tokens["space-2"],
    textAlign: "center",
  },
});
