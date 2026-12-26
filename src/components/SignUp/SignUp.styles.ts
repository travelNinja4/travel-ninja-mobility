/**
 * ------------------------------------------------------
 * Styles specific to the SignUp component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: tokens["color-bg"],
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: tokens["space-5"],
  },
  // Phones start at the top, where the keyboard can't cover the first fields.
  scrollWide: {
    justifyContent: "center",
  },
  column: {
    width: "100%",
    maxWidth: layout.contentMaxWidth,
    alignSelf: "center",
    gap: tokens["space-5"],
  },
  intro: {
    gap: tokens["space-1"],
  },
  title: {
    ...textStyles.h1,
    color: tokens["color-text"],
  },
  lead: {
    ...textStyles.lead,
    color: tokens["color-text-secondary"],
  },
  panelWide: {
    padding: tokens["space-6"],
  },
  // Stacked fields size to their content; side by side they share the row equally.
  stack: {
    gap: tokens["space-4"],
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: tokens["space-4"],
  },
  cell: {
    flex: 1,
  },
  actions: {
    gap: tokens["space-2"],
  },
  banner: {
    padding: tokens["space-3"],
    borderRadius: tokens["radius-md"],
    backgroundColor: tokens["color-danger-bg"],
  },
  bannerText: {
    ...textStyles.label,
    color: tokens["color-danger"],
  },
});
