/**
 * ------------------------------------------------------
 * Styles specific to the Payment component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

export const SHIELD_SIZE = 20;

export const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens["space-3"],
  },
  item: {
    ...textStyles.body,
    flex: 1,
    color: tokens["color-text"],
  },
  amount: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: tokens["color-text"],
  },
  due: {
    color: tokens["color-brand"],
  },
  muted: {
    ...textStyles.muted,
    color: tokens["color-text-muted"],
  },
  methods: {
    gap: tokens["space-3"],
  },
  secure: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  grow: {
    flex: 1,
  },
  error: {
    padding: tokens["space-3"],
    borderRadius: tokens["radius-md"],
    backgroundColor: tokens["color-danger-bg"],
  },
  errorText: {
    ...textStyles.label,
    color: tokens["color-danger"],
  },
});
