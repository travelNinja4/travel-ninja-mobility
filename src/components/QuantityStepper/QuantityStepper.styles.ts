/**
 * ------------------------------------------------------
 * Styles specific to the QuantityStepper component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize } from "@/constants/typography";

export const ICON_SIZE = 18;
const BUTTON_SIZE = 40;
const VALUE_MIN_WIDTH = 36;

export const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-2"],
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-surface"],
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: tokens["color-border"],
    boxShadow: tokens["shadow-sm"],
  },
  buttonPressed: {
    backgroundColor: tokens["color-surface-muted"],
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  value: {
    minWidth: VALUE_MIN_WIDTH,
    textAlign: "center",
    fontFamily: fontFamily.extrabold,
    fontSize: fontSize["5xl"],
    color: tokens["color-text"],
    fontVariant: ["tabular-nums"],
  },
});
