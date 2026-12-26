/**
 * ------------------------------------------------------
 * Styles specific to the BrandLogo component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

export const MARK_ICON_SIZE = 18;
const MARK_SIZE = 34;

export const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-2"],
  },
  mark: {
    width: MARK_SIZE,
    height: MARK_SIZE,
    borderRadius: tokens["radius-sm"],
    backgroundColor: tokens["color-brand"],
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    ...textStyles.brandName,
    color: tokens["color-text"],
  },
  subtitle: {
    ...textStyles.muted,
    color: tokens["color-text-muted"],
  },
});
