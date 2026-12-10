/**
 * ------------------------------------------------------
 * Styles specific to the SavedTourCard component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

export const HEART_SIZE = 18;
export const STAR_SIZE = 13;
/** Square thumbnail like the design; the card is at least this tall. */
const MEDIA_SIZE = 116;
const HEART_BUTTON_SIZE = 34;

export const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    minHeight: MEDIA_SIZE,
    backgroundColor: tokens["color-surface"],
    borderRadius: tokens["radius-lg"],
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
    gap: tokens["space-2"],
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  title: {
    ...textStyles.h3,
    fontSize: fontSize.lg,
    color: tokens["color-text"],
  },
  agency: {
    ...textStyles.muted,
    color: tokens["color-text-muted"],
  },
  heart: {
    width: HEART_BUTTON_SIZE,
    height: HEART_BUTTON_SIZE,
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-danger-bg"],
    alignItems: "center",
    justifyContent: "center",
  },
  heartPressed: {
    opacity: 0.7,
  },
  meta: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: tokens["color-text-secondary"],
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "auto",
    paddingTop: tokens["space-2"],
  },
  price: {
    fontFamily: fontFamily.extrabold,
    fontSize: fontSize.lg,
    color: tokens["color-brand"],
  },
  perPerson: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.sm,
    color: tokens["color-text-muted"],
  },
  rating: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-1"],
  },
  ratingText: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.sm,
    color: tokens["color-text"],
  },
});
