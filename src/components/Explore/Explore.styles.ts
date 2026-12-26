/**
 * ------------------------------------------------------
 * Styles specific to the Explore component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

/** Narrowest a card may get before the grid drops a column. */
export const MIN_CARD_WIDTH = 300;
export const MAX_COLUMNS = 4;
/**
 * Caps the grid on very large monitors so 4 cards don't stretch to 600px each.
 * Wide enough that a typical laptop or desktop window has no empty margins.
 */
export const GRID_MAX_WIDTH = 1600;
/** Search field width on wide windows; the suggestions panel matches it. */
const SEARCH_MAX_WIDTH = 760;

/** Column count and the exact card width for a given window width. */
export function getGridMetrics(windowWidth: number) {
  const paddingHorizontal =
    windowWidth < layout.tabletMinWidth ? tokens["space-5"] : tokens["space-6"];
  const gap = windowWidth < layout.tabletMinWidth ? tokens["space-4"] : tokens["space-5"];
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
    paddingBottom: tokens["space-7"],
  },
  header: {
    gap: tokens["space-6"],
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  intro: {
    gap: tokens["space-1"],
  },
  greeting: {
    ...textStyles.h1,
    color: tokens["color-text"],
  },
  lead: {
    ...textStyles.lead,
    color: tokens["color-text-secondary"],
  },
  /** Above the grid cells, so the dropdown and scrim can overlap them. */
  headerLayer: {
    zIndex: 1,
  },
  search: {
    zIndex: 2,
  },
  searchWide: {
    width: "100%",
    maxWidth: SEARCH_MAX_WIDTH,
  },
  // Web-only (dropdown variant): an invisible layer that closes the dropdown on
  // any click outside it, without tinting the page. `fixed` pins it to the
  // viewport without stretching the scroll height. RN's types omit "fixed",
  // but react-native-web passes it through to CSS.
  scrim: {
    position: "fixed" as "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 1,
    cursor: "auto",
  },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens["space-3"],
  },
  sectionTitle: {
    ...textStyles.h3,
    color: tokens["color-text"],
    flexShrink: 1,
  },
  sectionEnd: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-3"],
  },
  resultCount: {
    ...textStyles.muted,
    color: tokens["color-text-secondary"],
  },
  clearResults: {
    ...textStyles.label,
    color: tokens["color-brand"],
  },
  spinner: {
    paddingVertical: tokens["space-6"],
  },
  failure: {
    alignItems: "flex-start",
    gap: tokens["space-3"],
  },
  empty: {
    ...textStyles.body,
    color: tokens["color-text-secondary"],
  },
});
