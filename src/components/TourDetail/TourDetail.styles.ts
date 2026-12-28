/**
 * ------------------------------------------------------
 * Styles specific to the TourDetail component
 * ------------------------------------------------------
 */

import { Platform, StyleSheet, type ViewStyle } from "react-native";

import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

export const STAR_SIZE = 14;
export const LIST_ICON_SIZE = 16;
/** Two-column page on wide screens: content + booking card. */
const PAGE_MAX_WIDTH = 1200;
const ASIDE_WIDTH = 340;
/** How far the summary card rides up over the hero photo. */
const SUMMARY_OVERLAP = tokens["space-8"];
const THUMB_WIDTH = 112;
// 4:3. A fixed height, because on iOS the thumbnails stay invisible when sized with aspectRatio.
const THUMB_HEIGHT = 84;

/** Hero height: proportional on phones/tablets, fixed and generous on desktop. */
export function getHeroHeight(width: number, isWide: boolean) {
  if (isWide) return 460;
  return Math.min(400, Math.max(280, width * 0.72));
}

// Keeps the booking card in view while the content scrolls. Web only: native
// ScrollView has no sticky children, and the bar covers phones anyway.
const stickyAside: ViewStyle =
  Platform.OS === "web"
    ? ({ position: "sticky", top: tokens["space-6"] } as unknown as ViewStyle)
    : {};

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: tokens["color-bg"],
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: tokens["space-8"],
  },

  columns: {
    width: "100%",
    maxWidth: layout.contentMaxWidth,
    alignSelf: "center",
    paddingHorizontal: tokens["space-5"],
  },
  columnsWide: {
    maxWidth: PAGE_MAX_WIDTH,
    paddingHorizontal: tokens["space-6"],
    flexDirection: "row",
    alignItems: "flex-start",
    gap: tokens["space-7"],
  },
  main: {
    gap: tokens["space-6"],
  },
  mainWide: {
    flex: 1,
    minWidth: 0,
  },
  aside: {
    width: ASIDE_WIDTH,
    // Rides up over the hero with the summary card so their tops line up.
    marginTop: -SUMMARY_OVERLAP,
    ...stickyAside,
  },

  summary: {
    marginTop: -SUMMARY_OVERLAP,
    backgroundColor: tokens["color-surface"],
    borderRadius: tokens["radius-lg"],
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: tokens["color-border"],
    boxShadow: tokens["shadow-md"],
    padding: tokens["space-4"],
    gap: tokens["space-2"],
  },
  meta: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: tokens["color-text-secondary"],
  },
  title: {
    ...textStyles.h2,
    color: tokens["color-text"],
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: tokens["space-3"],
  },
  rating: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-1"],
  },
  ratingText: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.md,
    color: tokens["color-text"],
  },
  seatsBadge: {
    paddingHorizontal: tokens["space-2"],
    paddingVertical: 3,
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-warning-bg"],
  },
  seatsBadgeText: {
    ...textStyles.badge,
    color: tokens["color-warning"],
  },
  hostedBy: {
    ...textStyles.muted,
    color: tokens["color-text-muted"],
  },
  hostedByStrong: {
    fontFamily: fontFamily.semibold,
    color: tokens["color-text-secondary"],
  },

  // 2×2 on phones, one row of 4 from tablet width up.
  facts: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: tokens["space-3"],
  },
  factCell: {
    flexGrow: 1,
    flexBasis: "40%",
  },
  factCellQuarter: {
    flexBasis: "20%",
  },
  fact: {
    backgroundColor: tokens["color-surface"],
    borderRadius: tokens["radius-md"],
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: tokens["color-border"],
    paddingHorizontal: tokens["space-4"],
    paddingVertical: tokens["space-3"],
    gap: 2,
  },
  factLabel: {
    ...textStyles.meta,
    color: tokens["color-text-muted"],
  },
  factValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: tokens["color-text"],
  },

  section: {
    gap: tokens["space-3"],
  },
  sectionTitle: {
    ...textStyles.h3,
    color: tokens["color-text"],
  },
  paragraph: {
    ...textStyles.lead,
    color: tokens["color-text-secondary"],
  },

  thumbs: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: tokens["space-2"],
  },
  thumb: {
    width: THUMB_WIDTH,
    height: THUMB_HEIGHT,
    borderRadius: tokens["radius-md"],
    overflow: "hidden",
    backgroundColor: tokens["color-media-placeholder"],
  },
  thumbImage: {
    ...StyleSheet.absoluteFill,
  },
  pressed: {
    opacity: 0.8,
  },

  policyColumns: {
    gap: tokens["space-6"],
  },
  policyColumnsRow: {
    flexDirection: "row",
  },
  policyColumn: {
    flex: 1,
  },
  bullets: {
    gap: tokens["space-2"],
  },
  bullet: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-2"],
  },
  bulletText: {
    ...textStyles.body,
    color: tokens["color-text-secondary"],
    flex: 1,
  },
});
