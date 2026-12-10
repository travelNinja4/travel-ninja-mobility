/**
 * ------------------------------------------------------
 * Styles specific to the TravelerDetails component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

export const styles = StyleSheet.create({
  fieldStack: {
    gap: tokens["space-4"],
  },
  fieldRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: tokens["space-4"],
  },
  cell: {
    flex: 1,
  },
  errorBanner: {
    padding: tokens["space-3"],
    borderRadius: tokens["radius-md"],
    backgroundColor: tokens["color-danger-bg"],
  },
  errorBannerText: {
    ...textStyles.label,
    color: tokens["color-danger"],
  },
});
