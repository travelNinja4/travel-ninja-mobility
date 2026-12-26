/**
 * ------------------------------------------------------
 * Styles specific to the Divider component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

export const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-3"],
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: tokens["color-border-strong"],
  },
  label: {
    ...textStyles.meta,
    color: tokens["color-text-muted"],
  },
});
