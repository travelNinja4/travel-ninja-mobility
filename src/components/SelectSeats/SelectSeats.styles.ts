/**
 * ------------------------------------------------------
 * Styles specific to the SelectSeats component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

export const styles = StyleSheet.create({
  tour: {
    gap: 2,
  },
  tourTitle: {
    ...textStyles.meta,
    color: tokens["color-text-secondary"],
  },
  dates: {
    ...textStyles.h3,
    color: tokens["color-text"],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-3"],
  },
  grow: {
    flex: 1,
  },
  label: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: tokens["color-text"],
  },
  muted: {
    ...textStyles.muted,
    color: tokens["color-text-muted"],
  },
  soldOut: {
    fontFamily: fontFamily.semibold,
    color: tokens["color-danger"],
  },
  total: {
    fontFamily: fontFamily.extrabold,
    fontSize: fontSize.xl,
    color: tokens["color-text"],
  },
  helpButton: {
    alignSelf: "flex-start",
  },
});
