/**
 * ------------------------------------------------------
 * Styles specific to the Login component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

// Hero takes ~42% of the window, clamped so the form stays above the fold on
// short phones and the photo doesn't balloon on tall web windows.
export const HERO_RATIO = 0.42;
export const HERO_MIN_HEIGHT = 260;
export const HERO_MAX_HEIGHT = 440;
// Matches the centred form column in the tablet/web design.
const CONTENT_MAX_WIDTH = 440;
export const GOOGLE_ICON_SIZE = 20;

export const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: tokens["color-bg"],
  },
  scroll: {
    flexGrow: 1,
  },
  content: {
    width: "100%",
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: tokens["space-5"],
    paddingTop: tokens["space-6"],
    gap: tokens["space-5"],
  },
  intro: {
    gap: tokens["space-1"],
  },
  title: {
    ...textStyles.h2,
    color: tokens["color-text"],
  },
  lead: {
    ...textStyles.lead,
    color: tokens["color-text-secondary"],
  },
  error: {
    ...textStyles.muted,
    color: tokens["color-danger"],
    textAlign: "center",
  },
  googleIcon: {
    width: GOOGLE_ICON_SIZE,
    height: GOOGLE_ICON_SIZE,
  },
});
