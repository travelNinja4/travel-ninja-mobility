/**
 * ------------------------------------------------------
 * Styles specific to the Button component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

export const BUTTON_HEIGHT = 52;

export const styles = StyleSheet.create({
  base: {
    minHeight: BUTTON_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens["space-3"],
    paddingHorizontal: tokens["space-5"],
    borderRadius: tokens["radius-md"],
    borderCurve: "continuous",
    borderWidth: 1,
  },
  primary: {
    backgroundColor: tokens["color-brand"],
    borderColor: tokens["color-brand"],
  },
  primaryPressed: {
    backgroundColor: tokens["color-brand-hover"],
    borderColor: tokens["color-brand-hover"],
  },
  secondary: {
    backgroundColor: tokens["color-surface"],
    borderColor: tokens["color-border-strong"],
  },
  secondaryPressed: {
    backgroundColor: tokens["color-surface-muted"],
  },
  ghost: {
    backgroundColor: "transparent",
    borderColor: "transparent",
  },
  ghostPressed: {
    backgroundColor: tokens["color-brand-soft"],
  },
  // Soft red fill, for actions like cancelling a booking.
  danger: {
    backgroundColor: tokens["color-danger-bg"],
    borderColor: tokens["color-danger-bg"],
  },
  dangerPressed: {
    borderColor: tokens["color-danger"],
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    ...textStyles.button,
  },
  primaryLabel: {
    color: tokens["color-on-brand"],
  },
  secondaryLabel: {
    color: tokens["color-text"],
  },
  ghostLabel: {
    color: tokens["color-brand"],
  },
  dangerLabel: {
    color: tokens["color-danger"],
  },
});
