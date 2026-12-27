/**
 * ------------------------------------------------------
 * Styles specific to the LoadStatus component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

export const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: tokens["space-6"],
    paddingHorizontal: tokens["space-5"],
    gap: tokens["space-3"],
  },
  error: {
    ...textStyles.body,
    color: tokens["color-text-secondary"],
    textAlign: "center",
  },
});
