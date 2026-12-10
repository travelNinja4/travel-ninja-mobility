/**
 * ------------------------------------------------------
 * Styles specific to the IconButton component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";

export const ICON_SIZE = 20;
const BUTTON_SIZE = 40;
const DOT_SIZE = 8;

export const styles = StyleSheet.create({
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-surface"],
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: tokens["color-border"],
    boxShadow: tokens["shadow-sm"],
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    backgroundColor: tokens["color-surface-muted"],
  },
  dot: {
    position: "absolute",
    top: 9,
    right: 10,
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: tokens["color-danger"],
    // Ring in the button colour so the dot reads as cut out of the bell.
    borderWidth: 1.5,
    borderColor: tokens["color-surface"],
  },
});
