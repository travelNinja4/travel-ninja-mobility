/**
 * ------------------------------------------------------
 * Styles specific to the BookingConfirmed component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

export const CHECK_SIZE = 28;
const CHECK_CIRCLE = 64;

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: tokens["color-bg"],
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: tokens["space-5"],
  },
  column: {
    width: "100%",
    maxWidth: layout.contentMaxWidth,
    alignSelf: "center",
    gap: tokens["space-6"],
  },
  hero: {
    alignItems: "center",
    gap: tokens["space-2"],
  },
  check: {
    width: CHECK_CIRCLE,
    height: CHECK_CIRCLE,
    marginBottom: tokens["space-2"],
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-success-bg"],
  },
  title: {
    ...textStyles.h1,
    color: tokens["color-text"],
    textAlign: "center",
  },
  lead: {
    ...textStyles.lead,
    color: tokens["color-text-secondary"],
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens["space-3"],
  },
  rowLabel: {
    ...textStyles.muted,
    color: tokens["color-text-muted"],
  },
  rowValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: tokens["color-text"],
    flexShrink: 1,
    textAlign: "right",
  },
  badge: {
    paddingHorizontal: tokens["space-2"],
    paddingVertical: 3,
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-success-bg"],
  },
  badgeText: {
    ...textStyles.badge,
    color: tokens["color-success"],
  },
  actions: {
    gap: tokens["space-3"],
  },
});
