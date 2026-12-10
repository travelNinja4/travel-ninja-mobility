/**
 * ------------------------------------------------------
 * Styles specific to the RadioCard component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

const RADIO_SIZE = 20;
const DOT_SIZE = 10;

export const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-3"],
    padding: tokens["space-4"],
    borderRadius: tokens["radius-md"],
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: tokens["color-border"],
    backgroundColor: tokens["color-surface"],
  },
  cardSelected: {
    borderColor: tokens["color-brand"],
    backgroundColor: tokens["color-brand-soft"],
  },
  cardPressed: {
    backgroundColor: tokens["color-surface-muted"],
  },
  cardDisabled: {
    opacity: 0.5,
  },
  radio: {
    width: RADIO_SIZE,
    height: RADIO_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens["radius-full"],
    borderWidth: 2,
    borderColor: tokens["color-border-strong"],
    backgroundColor: tokens["color-surface"],
  },
  radioSelected: {
    borderColor: tokens["color-brand"],
  },
  radioDot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-brand"],
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: tokens["color-text"],
  },
  description: {
    ...textStyles.muted,
    color: tokens["color-text-muted"],
  },
});
