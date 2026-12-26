/**
 * ------------------------------------------------------
 * Styles specific to the TripCard component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

/** Square-ish thumbnail like the design; the card is at least this tall. */
const MEDIA_SIZE = 108;

export const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    minHeight: MEDIA_SIZE,
    backgroundColor: tokens["color-surface"],
    borderRadius: tokens["radius-lg"],
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: tokens["color-border"],
    boxShadow: tokens["shadow-sm"],
    overflow: "hidden",
  },
  pressed: {
    opacity: 0.9,
  },
  media: {
    width: MEDIA_SIZE,
    backgroundColor: tokens["color-media-placeholder"],
  },
  image: {
    ...StyleSheet.absoluteFill,
  },
  imageMuted: {
    opacity: 0.5,
  },
  body: {
    flex: 1,
    minWidth: 0,
    paddingVertical: tokens["space-3"],
    paddingLeft: tokens["space-4"],
    paddingRight: tokens["space-3"],
    gap: tokens["space-1"],
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: tokens["space-2"],
  },
  title: {
    ...textStyles.h3,
    fontSize: fontSize.lg,
    color: tokens["color-text"],
    flexShrink: 1,
  },
  meta: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: tokens["color-text-muted"],
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens["space-2"],
    marginTop: "auto",
    paddingTop: tokens["space-2"],
  },
  amount: {
    fontFamily: fontFamily.extrabold,
    fontSize: fontSize.lg,
    color: tokens["color-brand"],
  },
  amountCancelled: {
    color: tokens["color-text-muted"],
    textDecorationLine: "line-through",
  },
  reference: {
    flexShrink: 1,
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: tokens["color-text-muted"],
  },
});
