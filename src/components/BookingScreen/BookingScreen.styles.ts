/**
 * ------------------------------------------------------
 * Styles specific to the BookingScreen component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

export const BACK_ICON_SIZE = 20;
const BACK_SIZE = 40;

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: tokens["color-bg"],
  },

  topbar: {
    backgroundColor: tokens["color-bg"],
    paddingHorizontal: tokens["space-3"],
  },
  topbarInner: {
    height: tokens["top-h"],
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-2"],
  },
  back: {
    width: BACK_SIZE,
    height: BACK_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens["radius-full"],
  },
  backPressed: {
    backgroundColor: tokens["color-surface-muted"],
  },
  title: {
    ...textStyles.topbarTitle,
    flex: 1,
    color: tokens["color-text"],
  },

  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: tokens["space-5"],
    paddingTop: tokens["space-2"],
    paddingBottom: tokens["space-7"],
  },
  column: {
    width: "100%",
    maxWidth: layout.contentMaxWidth,
    alignSelf: "center",
    gap: tokens["space-4"],
  },
});
