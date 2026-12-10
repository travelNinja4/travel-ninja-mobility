/**
 * ------------------------------------------------------
 * Styles specific to the FilterChips component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize } from "@/constants/typography";

const CHIP_HEIGHT = 36;
const COUNT_SIZE = 20;

export const styles = StyleSheet.create({
  row: {
    gap: tokens["space-2"],
  },
  chip: {
    height: CHIP_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: tokens["radius-full"],
    borderWidth: 1,
    borderColor: tokens["color-border"],
    backgroundColor: tokens["color-surface"],
  },
  chipSelected: {
    backgroundColor: tokens["color-brand"],
    borderColor: tokens["color-brand"],
  },
  chipPressed: {
    backgroundColor: tokens["color-surface-muted"],
  },
  chipLabel: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.md,
    color: tokens["color-text"],
  },
  chipLabelSelected: {
    color: tokens["color-on-brand"],
  },
  count: {
    minWidth: COUNT_SIZE,
    height: COUNT_SIZE,
    paddingHorizontal: 6,
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-surface-muted"],
    alignItems: "center",
    justifyContent: "center",
  },
  countSelected: {
    backgroundColor: tokens["color-white-18"],
  },
  countText: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xs,
    color: tokens["color-text-secondary"],
  },
  countTextSelected: {
    color: tokens["color-on-brand"],
  },
});
