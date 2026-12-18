/**
 * ------------------------------------------------------
 * Styles specific to the SearchBar component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

export const SEARCH_ICON_SIZE = 20;
export const CLEAR_ICON_SIZE = 14;
const FIELD_HEIGHT = 52;
const FIELD_HEIGHT_WIDE = 60;
const CLEAR_SIZE = 32;

export const styles = StyleSheet.create({
  field: {
    height: FIELD_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-3"],
    paddingLeft: tokens["space-4"],
    paddingRight: tokens["space-2"],
    borderWidth: 1.5,
    borderColor: tokens["color-border"],
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-surface"],
    boxShadow: tokens["shadow-sm"],
  },
  fieldWide: {
    height: FIELD_HEIGHT_WIDE,
    paddingLeft: tokens["space-5"],
    paddingRight: tokens["space-1"] + 2,
  },
  fieldFocused: {
    borderColor: tokens["color-brand"],
    boxShadow: `0 0 0 4px ${tokens["color-focus-ring"]}`,
  },
  input: {
    flex: 1,
    height: "100%",
    fontFamily: fontFamily.medium,
    fontSize: fontSize.xl,
    color: tokens["color-text"],
    // Android's default vertical padding pushes the text off-centre.
    paddingVertical: 0,
    // Browsers draw their own focus ring; the field's border already shows focus.
    // RN's types omit "none", but react-native-web passes it through to CSS.
    outlineStyle: "none" as "solid",
    outlineWidth: 0,
  },
  clear: {
    width: CLEAR_SIZE,
    height: CLEAR_SIZE,
    borderRadius: CLEAR_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens["color-surface-muted"],
  },
  pressed: {
    opacity: 0.6,
  },
  submit: {
    height: FIELD_HEIGHT_WIDE - 14,
    paddingHorizontal: tokens["space-6"],
    borderRadius: tokens["radius-full"],
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens["color-brand"],
  },
  submitPressed: {
    backgroundColor: tokens["color-brand-hover"],
  },
  submitText: {
    ...textStyles.buttonSm,
    fontSize: fontSize.lg,
    color: tokens["color-on-brand"],
  },
});
