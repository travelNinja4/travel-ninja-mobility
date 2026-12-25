/**
 * ------------------------------------------------------
 * Styles specific to the Profile component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { fontFamily, fontSize, textStyles } from "@/constants/typography";

const AVATAR_SIZE = 64;

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: tokens["color-bg"],
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: tokens["space-5"],
    paddingBottom: tokens["space-6"],
  },
  column: {
    width: "100%",
    maxWidth: layout.contentMaxWidth,
    alignSelf: "center",
    gap: tokens["space-5"],
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-4"],
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens["radius-full"],
    backgroundColor: tokens["color-brand-mist"],
  },
  avatarText: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize["4xl"],
    color: tokens["color-brand"],
  },
  headerText: {
    flex: 1,
    gap: tokens["space-1"],
  },
  name: {
    ...textStyles.h1,
    color: tokens["color-text"],
  },
  since: {
    ...textStyles.muted,
    color: tokens["color-text-secondary"],
  },

  // One detail per line on phones, two from tablet width up.
  details: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: tokens["space-4"],
  },
  detail: {
    width: "100%",
    gap: 2,
  },
  detailHalf: {
    width: "50%",
    paddingRight: tokens["space-4"],
  },
  detailLabel: {
    ...textStyles.meta,
    color: tokens["color-text-muted"],
  },
  detailValue: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.lg,
    color: tokens["color-text"],
  },

  error: {
    padding: tokens["space-3"],
    borderRadius: tokens["radius-md"],
    backgroundColor: tokens["color-danger-bg"],
  },
  errorText: {
    ...textStyles.label,
    color: tokens["color-danger"],
  },
});
