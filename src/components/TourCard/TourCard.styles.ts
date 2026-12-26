/**
 * ------------------------------------------------------
 * Styles specific to the TourCard component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

export const STAR_SIZE = 14;
export const SAVE_ICON_SIZE = 18;
const SAVE_BUTTON_SIZE = 36;
// Wide crop like the design; fixed ratio keeps every grid row the same height.
const MEDIA_ASPECT_RATIO = 16 / 9;

export const styles = StyleSheet.create({
  card: {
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
    aspectRatio: MEDIA_ASPECT_RATIO,
    backgroundColor: tokens["color-media-placeholder"],
  },
  image: {
    ...StyleSheet.absoluteFill,
  },
  badge: {
    position: "absolute",
    left: tokens["space-3"],
    top: tokens["space-3"],
    paddingHorizontal: tokens["space-2"],
    paddingVertical: 3,
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-success-bg"],
  },
  badgeText: {
    ...textStyles.badge,
    color: tokens["color-success"],
  },
  saveButton: {
    position: "absolute",
    right: tokens["space-3"],
    top: tokens["space-3"],
    width: SAVE_BUTTON_SIZE,
    height: SAVE_BUTTON_SIZE,
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-white-94"],
    boxShadow: tokens["shadow-sm"],
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonPressed: {
    backgroundColor: tokens["color-surface-muted"],
  },
  body: {
    padding: tokens["space-4"],
    paddingTop: tokens["space-3"],
  },
  meta: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: tokens["color-text-secondary"],
  },
  title: {
    ...textStyles.h3,
    color: tokens["color-text"],
    marginTop: tokens["space-1"],
  },
  agency: {
    ...textStyles.muted,
    color: tokens["color-text-muted"],
    marginTop: tokens["space-1"],
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: tokens["space-3"],
  },
  price: {
    fontFamily: fontFamily.extrabold,
    fontSize: fontSize.xl,
    color: tokens["color-brand"],
  },
  perPerson: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.md,
    color: tokens["color-text-muted"],
  },
  rating: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-1"],
  },
  ratingText: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.md,
    color: tokens["color-text"],
  },
});
