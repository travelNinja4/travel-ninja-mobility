/**
 * ------------------------------------------------------
 * Styles specific to the BookingPanel component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

export const styles = StyleSheet.create({
  // Bottom bar (phones, tablets)
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-4"],
    paddingHorizontal: tokens["space-5"],
    paddingTop: tokens["space-3"],
    backgroundColor: tokens["color-surface"],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: tokens["color-border"],
  },
  barButton: {
    flex: 1,
  },
  price: {
    fontFamily: fontFamily.extrabold,
    fontSize: fontSize["2xl"],
    color: tokens["color-text"],
  },

  // Side card (wide screens)
  card: {
    backgroundColor: tokens["color-surface"],
    borderRadius: tokens["radius-lg"],
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: tokens["color-border"],
    boxShadow: tokens["shadow-md"],
    padding: tokens["space-5"],
    gap: tokens["space-1"],
  },
  priceLarge: {
    fontFamily: fontFamily.extrabold,
    fontSize: fontSize["6xl"],
    color: tokens["color-text"],
  },
  detail: {
    ...textStyles.body,
    color: tokens["color-text-secondary"],
  },
  lowSeats: {
    fontFamily: fontFamily.semibold,
    color: tokens["color-warning"],
  },
  cardButton: {
    marginTop: tokens["space-4"],
  },

  // Shared
  from: {
    ...textStyles.meta,
    color: tokens["color-text-muted"],
  },
  perPerson: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: tokens["color-text-muted"],
  },
});
