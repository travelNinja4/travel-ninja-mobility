/**
 * ------------------------------------------------------
 * Styles specific to the Trips component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

export const EMPTY_ICON_SIZE = 32;
const EMPTY_ICON_BOX = 72;
const EMPTY_TEXT_MAX_WIDTH = 320;

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: tokens["color-bg"],
  },
  // Header and list share a centred column (max width and padding come from the grid metrics).
  header: {
    width: "100%",
    alignSelf: "center",
    gap: tokens["space-4"],
    paddingBottom: tokens["space-3"],
  },
  title: {
    ...textStyles.h1,
    color: tokens["color-text"],
  },
  list: {
    flex: 1,
  },
  content: {
    width: "100%",
    alignSelf: "center",
    paddingTop: tokens["space-2"],
  },
  contentEmpty: {
    flexGrow: 1,
  },

  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: tokens["space-9"],
    gap: tokens["space-3"],
  },
  emptyIcon: {
    width: EMPTY_ICON_BOX,
    height: EMPTY_ICON_BOX,
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-brand-soft"],
    alignItems: "center",
    justifyContent: "center",
    marginBottom: tokens["space-2"],
  },
  emptyTitle: {
    ...textStyles.h2,
    color: tokens["color-text"],
    textAlign: "center",
  },
  emptyText: {
    ...textStyles.lead,
    color: tokens["color-text-secondary"],
    textAlign: "center",
    maxWidth: EMPTY_TEXT_MAX_WIDTH,
  },
  emptyAction: {
    marginTop: tokens["space-3"],
    minWidth: 200,
  },
});
