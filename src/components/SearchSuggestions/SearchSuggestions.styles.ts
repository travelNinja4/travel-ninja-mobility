/**
 * ------------------------------------------------------
 * Styles specific to the SearchSuggestions component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

export const DESTINATION_ICON_SIZE = 20;
export const STAR_SIZE = 11;
const LEADING_SIZE = 44;
/** Gap between the search field and the floating panel. */
const DROPDOWN_OFFSET = 10;

export const styles = StyleSheet.create({
  panel: {
    paddingTop: tokens["space-4"],
    paddingHorizontal: tokens["space-2"],
    gap: tokens["space-3"],
    backgroundColor: tokens["color-surface"],
    borderWidth: 1,
    borderColor: tokens["color-border"],
    borderRadius: tokens["radius-lg"],
    borderCurve: "continuous",
  },
  dropdown: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    marginTop: DROPDOWN_OFFSET,
    boxShadow: tokens["shadow-lg"],
  },
  inline: {
    boxShadow: tokens["shadow-sm"],
  },
  section: {
    gap: tokens["space-1"],
  },
  sectionLabel: {
    ...textStyles.eyebrow,
    fontSize: fontSize.xs,
    color: tokens["color-text-secondary"],
    paddingHorizontal: tokens["space-3"],
    paddingBottom: tokens["space-1"],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-3"],
    paddingHorizontal: tokens["space-3"],
    paddingVertical: tokens["space-2"],
    borderRadius: tokens["radius-md"],
    borderCurve: "continuous",
  },
  rowActive: {
    backgroundColor: tokens["color-surface-muted"],
  },
  destinationIcon: {
    width: LEADING_SIZE,
    height: LEADING_SIZE,
    borderRadius: tokens["radius-md"],
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens["color-brand-soft"],
  },
  thumb: {
    width: LEADING_SIZE,
    height: LEADING_SIZE,
    borderRadius: tokens["radius-md"],
    backgroundColor: tokens["color-media-placeholder"],
  },
  rowText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  rowTitle: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.lg,
    color: tokens["color-text"],
  },
  match: {
    fontFamily: fontFamily.extrabold,
  },
  rowMeta: {
    ...textStyles.muted,
    fontSize: fontSize.sm,
    color: tokens["color-text-secondary"],
  },
  rowEnd: {
    alignItems: "flex-end",
    gap: 2,
  },
  price: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: tokens["color-brand"],
  },
  rating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens["space-2"],
    paddingHorizontal: tokens["space-3"],
    paddingVertical: tokens["space-4"],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: tokens["color-border"],
  },
  seeAll: {
    ...textStyles.label,
    color: tokens["color-brand"],
  },
  hints: {
    ...textStyles.muted,
    fontSize: fontSize.sm,
    color: tokens["color-text-secondary"],
  },
  pressed: {
    opacity: 0.6,
  },
  empty: {
    gap: tokens["space-1"],
    paddingHorizontal: tokens["space-3"],
    paddingBottom: tokens["space-4"],
  },
  emptyTitle: {
    ...textStyles.label,
    fontSize: fontSize.lg,
    color: tokens["color-text"],
  },
  emptyHint: {
    ...textStyles.muted,
    color: tokens["color-text-secondary"],
  },
});
