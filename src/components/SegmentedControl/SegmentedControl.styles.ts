/**
 * ------------------------------------------------------
 * Styles specific to the SegmentedControl component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { FIELD_HEIGHT } from "@/components/TextField/TextField.styles";
import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

const TRACK_PADDING = 4;

export const styles = StyleSheet.create({
  // Label and height match TextField so the control sits naturally in a form.
  container: {
    gap: tokens["space-2"],
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: tokens["color-text-secondary"],
  },
  track: {
    height: FIELD_HEIGHT,
    flexDirection: "row",
    padding: TRACK_PADDING,
    gap: TRACK_PADDING,
    borderRadius: tokens["radius-md"],
    borderCurve: "continuous",
    backgroundColor: tokens["color-surface-muted"],
  },
  // A ring rather than a border, so showing an error doesn't shift the options.
  trackError: {
    boxShadow: `0 0 0 1px ${tokens["color-danger"]}`,
  },
  error: {
    ...textStyles.muted,
    color: tokens["color-danger"],
  },
  option: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: tokens["space-2"],
    borderRadius: tokens["radius-sm"],
    borderCurve: "continuous",
  },
  optionSelected: {
    backgroundColor: tokens["color-surface"],
    boxShadow: tokens["shadow-sm"],
  },
  optionPressed: {
    backgroundColor: tokens["color-border"],
  },
  optionLabel: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.base,
    color: tokens["color-text-secondary"],
  },
  optionLabelSelected: {
    color: tokens["color-text"],
  },
});
