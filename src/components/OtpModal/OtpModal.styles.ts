/**
 * ------------------------------------------------------
 * Styles specific to the OtpModal component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";

/** At or above this window width the bottom sheet becomes a centred dialog (tablets, browsers). */
export const DIALOG_MIN_WIDTH = 600;
const DIALOG_MAX_WIDTH = 420;
const GRABBER_WIDTH = 36;
const GRABBER_HEIGHT = 4;

export const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  overlaySheet: {
    justifyContent: "flex-end",
  },
  overlayDialog: {
    justifyContent: "center",
    alignItems: "center",
    padding: tokens["space-6"],
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(16, 24, 18, 0.5)",
  },
  card: {
    backgroundColor: tokens["color-surface"],
    paddingHorizontal: tokens["space-5"],
    paddingTop: tokens["space-3"],
    gap: tokens["space-4"],
    boxShadow: tokens["shadow-lg"],
    borderCurve: "continuous",
  },
  sheet: {
    width: "100%",
    borderTopLeftRadius: tokens["radius-xl"],
    borderTopRightRadius: tokens["radius-xl"],
  },
  dialog: {
    width: "100%",
    maxWidth: DIALOG_MAX_WIDTH,
    borderRadius: tokens["radius-xl"],
    paddingTop: tokens["space-5"],
    paddingBottom: tokens["space-6"],
    paddingHorizontal: tokens["space-6"],
  },
  grabber: {
    alignSelf: "center",
    width: GRABBER_WIDTH,
    height: GRABBER_HEIGHT,
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-border-strong"],
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: tokens["space-3"],
  },
  headerText: {
    flex: 1,
    gap: tokens["space-1"],
  },
  title: {
    ...textStyles.h2,
    color: tokens["color-text"],
  },
  lead: {
    ...textStyles.body,
    color: tokens["color-text-secondary"],
  },
  phone: {
    ...textStyles.label,
    fontSize: textStyles.body.fontSize,
    color: tokens["color-text"],
  },
  link: {
    ...textStyles.label,
    fontSize: textStyles.body.fontSize,
    color: tokens["color-brand"],
  },
  closeButton: {
    padding: tokens["space-1"],
    borderRadius: tokens["radius-full"],
  },
  pressed: {
    opacity: 0.6,
  },
  error: {
    ...textStyles.muted,
    color: tokens["color-danger"],
    textAlign: "center",
  },
  notice: {
    ...textStyles.muted,
    color: tokens["color-success"],
    textAlign: "center",
  },
  resendRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: tokens["space-1"],
    minHeight: 24,
  },
  muted: {
    ...textStyles.muted,
    color: tokens["color-text-muted"],
  },
  resendLink: {
    ...textStyles.label,
    color: tokens["color-brand"],
  },
  disabledLink: {
    color: tokens["color-text-muted"],
  },
});
