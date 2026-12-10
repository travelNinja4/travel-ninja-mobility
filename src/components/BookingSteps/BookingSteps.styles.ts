/**
 * ------------------------------------------------------
 * Styles specific to the BookingSteps component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";

const SEGMENT_HEIGHT = 4;

export const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: tokens["space-2"],
  },
  segment: {
    flex: 1,
    height: SEGMENT_HEIGHT,
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-border"],
  },
  segmentDone: {
    backgroundColor: tokens["color-brand"],
  },
});
