/**
 * ------------------------------------------------------
 * Styles specific to the TourDetailStatus component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

export const styles = StyleSheet.create({
  status: {
    alignItems: "center",
    gap: tokens["space-4"],
    paddingVertical: tokens["space-7"],
  },
  error: {
    ...textStyles.body,
    color: tokens["color-text-secondary"],
    textAlign: "center",
  },
});
