/**
 * ------------------------------------------------------
 * Styles specific to the TabBarItem component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

export const BOTTOM_ICON_SIZE = 22;
export const HEADER_ICON_SIZE = 20;
const HEADER_ITEM_HEIGHT = 40;

export const styles = StyleSheet.create({
  // Bottom bar: icon over label, each item takes an equal share of the bar.
  bottom: {
    flex: 1,
    height: tokens["nav-h"],
    alignItems: "center",
    justifyContent: "center",
    gap: tokens["space-1"],
  },
  bottomLabel: {
    ...textStyles.tab,
  },
  // Wide header: icon beside label in a pill, filled when focused.
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-2"],
    height: HEADER_ITEM_HEIGHT,
    paddingHorizontal: tokens["space-4"],
    borderRadius: tokens["radius-full"],
  },
  headerFocused: {
    backgroundColor: tokens["color-brand-soft"],
  },
  headerLabel: {
    ...textStyles.label,
  },
  pressed: {
    opacity: 0.7,
  },
});
