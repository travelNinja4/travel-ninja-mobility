/**
 * ------------------------------------------------------
 * Styles specific to the BookingFooter component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

export const styles = StyleSheet.create({
  bar: {
    paddingTop: tokens["space-3"],
    paddingHorizontal: tokens["space-5"],
    backgroundColor: tokens["color-surface"],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: tokens["color-border"],
  },
  inner: {
    width: "100%",
    maxWidth: layout.contentMaxWidth,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-4"],
  },
  summary: {
    flexShrink: 0,
  },
  summaryLabel: {
    ...textStyles.meta,
    color: tokens["color-text-muted"],
  },
  summaryValue: {
    fontFamily: fontFamily.extrabold,
    fontSize: fontSize["2xl"],
    color: tokens["color-text"],
  },
  button: {
    flex: 1,
  },
});
