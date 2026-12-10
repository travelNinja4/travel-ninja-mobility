/**
 * ------------------------------------------------------
 * Styles specific to the HeartIcon component
 * ------------------------------------------------------
 */

import { StyleSheet, type ViewStyle } from "react-native";

/**
 * The Material heart spans 20 of its 24 units, so the drawn heart is scaled to
 * the same share of `size` and lines up with the outlined glyph.
 */
const WIDTH_RATIO = 20 / 24;

/**
 * Geometry of the drawn heart for a given icon size.
 *
 * Built on a 100 × 90 unit box: two 52 × 80 pills, rounded on top, each
 * rotated 45° about a bottom corner so they meet in the point at the bottom.
 */
export function getHeartShape(size: number) {
  const unit = (size * WIDTH_RATIO) / 100;
  const lobe: ViewStyle = {
    position: "absolute",
    top: 0,
    width: 52 * unit,
    height: 80 * unit,
    borderTopLeftRadius: 50 * unit,
    borderTopRightRadius: 50 * unit,
  };
  return {
    heart: { width: 100 * unit, height: 90 * unit } satisfies ViewStyle,
    lobe,
    leftLobe: {
      left: 0,
      transform: [{ rotate: "45deg" }],
      transformOrigin: "100% 100%",
    } satisfies ViewStyle,
    rightLobe: {
      left: 50 * unit,
      transform: [{ rotate: "-45deg" }],
      transformOrigin: "0% 100%",
    } satisfies ViewStyle,
  };
}

export const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    justifyContent: "center",
  },
});
