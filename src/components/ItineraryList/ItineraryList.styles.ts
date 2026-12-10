/**
 * ------------------------------------------------------
 * Styles specific to the ItineraryList component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

export const PIN_SIZE = 14;
const MARKER_SIZE = 28;

export const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: tokens["space-3"],
  },
  rail: {
    width: MARKER_SIZE,
    alignItems: "center",
  },
  marker: {
    width: MARKER_SIZE,
    height: MARKER_SIZE,
    borderRadius: MARKER_SIZE / 2,
    backgroundColor: tokens["color-brand-soft"],
    borderWidth: 1,
    borderColor: tokens["color-brand-mist"],
    alignItems: "center",
    justifyContent: "center",
  },
  markerText: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.sm,
    color: tokens["color-brand"],
  },
  // Connects this day's marker to the next one.
  line: {
    flex: 1,
    width: 2,
    marginVertical: tokens["space-1"],
    backgroundColor: tokens["color-brand-mist"],
  },
  body: {
    flex: 1,
    paddingTop: tokens["space-1"],
    gap: 2,
  },
  bodySpaced: {
    paddingBottom: tokens["space-5"],
  },
  dayLabel: {
    ...textStyles.meta,
    color: tokens["color-text-muted"],
  },
  title: {
    ...textStyles.h3,
    color: tokens["color-text"],
  },
  location: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-1"],
  },
  locationText: {
    ...textStyles.muted,
    color: tokens["color-text-muted"],
  },
  description: {
    ...textStyles.body,
    color: tokens["color-text-secondary"],
    marginTop: tokens["space-1"],
  },
});
