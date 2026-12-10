/**
 * ------------------------------------------------------
 * Styles specific to the TextField component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

export const FIELD_HEIGHT = 50;

// Prefix and input share one text style so "+91" and the digits read as one value.
const value = {
  fontFamily: fontFamily.regular,
  fontSize: fontSize.xl,
  color: tokens["color-text"],
} as const;

export const styles = StyleSheet.create({
  container: {
    gap: tokens["space-2"],
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: tokens["color-text-secondary"],
  },
  field: {
    height: FIELD_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: tokens["space-4"],
    borderWidth: 1,
    borderColor: tokens["color-border"],
    borderRadius: tokens["radius-md"],
    borderCurve: "continuous",
    backgroundColor: tokens["color-surface"],
  },
  fieldFocused: {
    borderColor: tokens["color-brand"],
    boxShadow: `0 0 0 3px ${tokens["color-focus-ring"]}`,
  },
  fieldError: {
    borderColor: tokens["color-danger"],
  },
  fieldDisabled: {
    backgroundColor: tokens["color-surface-muted"],
  },
  prefix: {
    ...value,
    marginRight: tokens["space-2"],
  },
  input: {
    ...value,
    flex: 1,
    height: "100%",
    // Android adds its own vertical padding, which pushes text off-centre.
    paddingVertical: 0,
    // Web draws its own focus ring on top of ours. Browsers use `outline-style: auto`,
    // which ignores outline-width, so the style itself must be "none". RN's types
    // omit "none", but react-native-web passes it through to CSS.
    outlineStyle: "none" as "solid",
    outlineWidth: 0,
  },
  inputDisabled: {
    color: tokens["color-text-muted"],
  },
  error: {
    ...textStyles.muted,
    color: tokens["color-danger"],
  },
});
