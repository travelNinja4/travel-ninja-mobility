/**
 * ------------------------------------------------------
 * Styles specific to the GoogleButton component
 * ------------------------------------------------------
 */

import { StyleSheet } from "react-native";

const ICON_SIZE = 20;
/** Google's "large" button is 40px; the rest keeps its outline from being cut off. */
const WEB_HEIGHT = 44;

export const styles = StyleSheet.create({
  // Holds the space while Google's script loads, so the page doesn't jump.
  container: {
    minHeight: WEB_HEIGHT,
    justifyContent: "center",
  },
  slot: {
    alignItems: "center",
  },
  inactive: {
    opacity: 0.5,
    pointerEvents: "none",
  },
  spinner: {
    position: "absolute",
    alignSelf: "center",
  },
  icon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
  },
});
