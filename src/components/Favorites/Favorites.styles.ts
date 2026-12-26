/**
 * ------------------------------------------------------
 * Styles specific to the Favorites component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";
import { GRID_DEFAULTS } from "@/utils/gridMetrics";

export const EMPTY_ICON_SIZE = 32;
const EMPTY_ICON_BOX = 72;
const EMPTY_TEXT_MAX_WIDTH = 320;

export const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: tokens["color-bg"],
  },
  content: {
    width: "100%",
    maxWidth: GRID_DEFAULTS.maxWidth,
    alignSelf: "center",
    paddingTop: tokens["space-4"],
  },
  contentEmpty: {
    flexGrow: 1,
  },
  count: {
    ...textStyles.label,
    color: tokens["color-text-secondary"],
  },

  status: {
    alignItems: "center",
    gap: tokens["space-3"],
    paddingVertical: tokens["space-6"],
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
