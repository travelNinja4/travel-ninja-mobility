/**
 * ------------------------------------------------------
 * Styles specific to the TabNavigator component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: tokens["color-bg"],
  },
  hidden: {
    display: "none",
  },
  slot: {
    flex: 1,
  },

  // Bottom bar (phones, tablets, narrow web)
  bottomBar: {
    flexDirection: "row",
    backgroundColor: tokens["color-surface"],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: tokens["color-border"],
  },

  // Top header (wide web)
  header: {
    backgroundColor: tokens["color-surface"],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: tokens["color-border"],
  },
  // Full window width: brand pinned left, nav pinned right.
  headerInner: {
    height: tokens["top-h"] + tokens["space-3"],
    paddingHorizontal: tokens["space-6"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerEnd: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-4"],
  },
  headerDivider: {
    width: StyleSheet.hairlineWidth,
    height: tokens["space-6"],
    backgroundColor: tokens["color-border-strong"],
  },
  headerNav: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-1"],
  },
});
