/**
 * ------------------------------------------------------
 * Styles specific to the OtpInput component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize } from "@/constants/typography";

const BOX_HEIGHT = 56;
// Boxes share the row but stop growing on wide dialogs, so the code reads as one group.
const BOX_MAX_WIDTH = 52;

export const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    gap: tokens["space-2"],
  },
  box: {
    flex: 1,
    maxWidth: BOX_MAX_WIDTH,
    height: BOX_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: tokens["color-border"],
    borderRadius: tokens["radius-md"],
    borderCurve: "continuous",
    backgroundColor: tokens["color-surface"],
  },
  boxActive: {
    borderColor: tokens["color-brand"],
    boxShadow: `0 0 0 3px ${tokens["color-focus-ring"]}`,
  },
  boxError: {
    borderColor: tokens["color-danger"],
  },
  boxDisabled: {
    backgroundColor: tokens["color-surface-muted"],
  },
  digit: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize["5xl"],
    color: tokens["color-text"],
  },
  // The real input sits over the boxes and takes every tap, so focus, paste and
  // the OS autofill chip all work; its own text and caret are invisible.
  input: {
    ...StyleSheet.absoluteFill,
    color: "transparent",
    fontSize: 1,
    opacity: 0.02,
    // Web draws a focus outline around the invisible input; the boxes show focus instead.
    outlineStyle: "none" as "solid",
    outlineWidth: 0,
  },
});
