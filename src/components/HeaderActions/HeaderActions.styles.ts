/**
 * ------------------------------------------------------
 * Styles specific to the HeaderActions component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

import { tokens } from "@/constants/tokens";

export const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens["space-2"],
  },
});
