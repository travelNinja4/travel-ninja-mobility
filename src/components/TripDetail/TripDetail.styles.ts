/**
 * ------------------------------------------------------
 * Styles specific to the TripDetail component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

export const NOTICE_ICON_SIZE = 18;
/** Wide, short photo like the design: ~150pt on a phone, ~280pt at the full column width. */
const MEDIA_ASPECT_RATIO = 2.4;

const card = {
  backgroundColor: tokens["color-surface"],
  borderRadius: tokens["radius-lg"],
  borderCurve: "continuous",
  borderWidth: StyleSheet.hairlineWidth,
  borderColor: tokens["color-border"],
  boxShadow: tokens["shadow-sm"],
} as const;

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: tokens["color-bg"],
  },
  content: {
    paddingTop: tokens["space-4"],
    paddingHorizontal: tokens["space-5"],
  },
  column: {
    width: "100%",
    maxWidth: layout.contentMaxWidth,
    alignSelf: "center",
    gap: tokens["space-4"],
  },

  tourCard: {
    ...card,
    overflow: "hidden",
  },
  media: {
    aspectRatio: MEDIA_ASPECT_RATIO,
    backgroundColor: tokens["color-media-placeholder"],
  },
  image: {
    ...StyleSheet.absoluteFill,
  },
  imageMuted: {
    opacity: 0.5,
  },
  tourBody: {
    padding: tokens["space-4"],
    gap: tokens["space-1"],
  },
  tourHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: tokens["space-3"],
  },
  tourTitle: {
    ...textStyles.h3,
    color: tokens["color-text"],
    flexShrink: 1,
  },
  muted: {
    ...textStyles.muted,
    color: tokens["color-text-muted"],
  },
  body: {
    ...textStyles.body,
    color: tokens["color-text-secondary"],
  },

  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: tokens["space-3"],
    padding: tokens["space-4"],
    borderRadius: tokens["radius-md"],
    borderCurve: "continuous",
  },
  notice_warning: {
    backgroundColor: tokens["color-warning-bg"],
  },
  notice_danger: {
    backgroundColor: tokens["color-danger-bg"],
  },
  notice_neutral: {
    backgroundColor: tokens["color-surface-muted"],
  },
  noticeText: {
    ...textStyles.label,
    flex: 1,
  },

  // 2×2 on phones, one row of 4 from tablet width up.
  stats: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: tokens["space-3"],
  },
  statCell: {
    flexGrow: 1,
    flexBasis: "40%",
  },
  statCellQuarter: {
    flexBasis: "20%",
  },
  stat: {
    ...card,
    boxShadow: undefined,
    borderRadius: tokens["radius-md"],
    paddingHorizontal: tokens["space-4"],
    paddingVertical: tokens["space-3"],
    gap: 2,
  },
  statLabel: {
    ...textStyles.meta,
    color: tokens["color-text-muted"],
  },
  statValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: tokens["color-text"],
  },
  statCaption: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: tokens["color-text-muted"],
  },

  traveler: {
    gap: 2,
  },
  travelerDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: tokens["color-border"],
    paddingTop: tokens["space-3"],
  },
  travelerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens["space-2"],
  },
  travelerName: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.lg,
    color: tokens["color-text"],
    flexShrink: 1,
  },

  actions: {
    gap: tokens["space-3"],
    marginTop: tokens["space-2"],
  },
  policy: {
    ...textStyles.muted,
    color: tokens["color-text-muted"],
    textAlign: "center",
  },
});
