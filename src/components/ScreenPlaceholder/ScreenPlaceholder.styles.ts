/**
 * ------------------------------------------------------
 * Styles specific to the ScreenPlaceholder component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

export const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: tokens["color-bg"],
  },
  scroll: {
    flexGrow: 1,
    paddingBottom: tokens["space-6"],
  },
  content: {
    width: "100%",
    maxWidth: layout.contentMaxWidth,
    alignSelf: "center",
    paddingHorizontal: tokens["space-5"],
    gap: tokens["space-2"],
  },
  title: {
    ...textStyles.h1,
    color: tokens["color-text"],
  },
  description: {
    ...textStyles.lead,
    color: tokens["color-text-secondary"],
  },
});
