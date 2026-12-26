/**
 * ------------------------------------------------------
 * Styles specific to the TourGallery component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize } from "@/constants/typography";

export const OVERLAY_ICON_SIZE = 18;
const OVERLAY_BUTTON_SIZE = 38;
const DOT_SIZE = 6;
const DOT_ACTIVE_WIDTH = 16;

export const styles = StyleSheet.create({
  container: {
    backgroundColor: tokens["color-media-placeholder"],
    overflow: "hidden",
  },
  topBar: {
    position: "absolute",
    left: tokens["space-4"],
    right: tokens["space-4"],
    flexDirection: "row",
    justifyContent: "space-between",
  },
  topBarEnd: {
    flexDirection: "row",
    gap: tokens["space-2"],
  },
  overlayButton: {
    width: OVERLAY_BUTTON_SIZE,
    height: OVERLAY_BUTTON_SIZE,
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-white-94"],
    boxShadow: tokens["shadow-sm"],
    alignItems: "center",
    justifyContent: "center",
  },
  overlayButtonPressed: {
    backgroundColor: tokens["color-surface-muted"],
  },
  arrow: {
    position: "absolute",
    top: "50%",
    marginTop: -OVERLAY_BUTTON_SIZE / 2,
  },
  arrowLeft: {
    left: tokens["space-4"],
  },
  arrowRight: {
    right: tokens["space-4"],
  },
  // Sits above the summary card's overlap so the dots stay visible.
  dots: {
    position: "absolute",
    bottom: tokens["space-9"],
    alignSelf: "center",
    flexDirection: "row",
    gap: tokens["space-1"],
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: tokens["color-white-45"],
  },
  dotActive: {
    width: DOT_ACTIVE_WIDTH,
    backgroundColor: tokens["color-text-on-media"],
  },
  counter: {
    position: "absolute",
    bottom: tokens["space-9"],
    right: tokens["space-4"],
    paddingHorizontal: tokens["space-2"],
    paddingVertical: 2,
    borderRadius: tokens["radius-full"],
    // Same scrim the hero overlay gradient uses.
    backgroundColor: tokens["gradient-hero-overlay"].colors[1],
  },
  counterText: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xs,
    color: tokens["color-text-on-media"],
  },
});
