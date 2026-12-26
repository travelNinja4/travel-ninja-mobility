/**
 * ------------------------------------------------------
 * Styles specific to the Panel component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

export const styles = StyleSheet.create({
  container: {
    backgroundColor: tokens["color-surface"],
    borderRadius: tokens["radius-lg"],
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: tokens["color-border"],
    boxShadow: tokens["shadow-sm"],
    padding: tokens["space-4"],
  },
  spacingSm: {
    gap: tokens["space-3"],
  },
  spacingMd: {
    gap: tokens["space-4"],
  },
  title: {
    ...textStyles.h3,
    color: tokens["color-text"],
  },
});
