/**
 * ------------------------------------------------------
 * Styles specific to the Favorites component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

export const EMPTY_ICON_SIZE = 32;
/** Narrowest a horizontal card may get before the grid drops a column. */
export const MIN_CARD_WIDTH = 360;
export const MAX_COLUMNS = 3;
/** Caps the grid on large monitors so cards don't stretch into long empty strips. */
export const GRID_MAX_WIDTH = 1200;
const EMPTY_ICON_BOX = 72;
const EMPTY_TEXT_MAX_WIDTH = 320;

/** Column count and exact card width for a given window width. */
export function getGridMetrics(windowWidth: number) {
  const isPhone = windowWidth < layout.tabletMinWidth;
  const paddingHorizontal = isPhone ? tokens["space-5"] : tokens["space-6"];
  const gap = isPhone ? tokens["space-3"] : tokens["space-4"];
  const contentWidth = Math.min(windowWidth, GRID_MAX_WIDTH) - paddingHorizontal * 2;
  const columns = Math.max(
    1,
    Math.min(MAX_COLUMNS, Math.floor((contentWidth + gap) / (MIN_CARD_WIDTH + gap))),
  );
  // Explicit width (not flex: 1) so a short last row keeps the same card size.
  const cardWidth = (contentWidth - gap * (columns - 1)) / columns;
  return { columns, cardWidth, gap, paddingHorizontal };
}

export const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: tokens["color-bg"],
  },
  content: {
    width: "100%",
    maxWidth: GRID_MAX_WIDTH,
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
