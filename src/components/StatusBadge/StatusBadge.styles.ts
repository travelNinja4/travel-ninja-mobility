/**
 * ------------------------------------------------------
 * Styles specific to the StatusBadge component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

import type { StatusBadgeTone } from "./StatusBadge";

export const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: tokens["space-2"],
    paddingVertical: 3,
    borderRadius: tokens["radius-full"],
  },
  label: {
    ...textStyles.badge,
  },
});

const tone = (background: string, color: string) =>
  StyleSheet.create({ container: { backgroundColor: background }, text: { color } });

export const toneStyles: Record<StatusBadgeTone, ReturnType<typeof tone>> = {
  success: tone(tokens["color-success-bg"], tokens["color-success"]),
  warning: tone(tokens["color-warning-bg"], tokens["color-warning"]),
  neutral: tone(tokens["color-surface-muted"], tokens["color-text-secondary"]),
  danger: tone(tokens["color-danger-bg"], tokens["color-danger"]),
};
