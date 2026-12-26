/**
 * Heart icon that renders truly filled when saved on every platform, outlined otherwise
 *
 * iOS uses SF Symbols (`heart` / `heart.fill`). Android and web render symbols
 * from the Material Symbols font, which ships only the outlined style, so a
 * "filled" `favorite` glyph still looks like an outline there. On those
 * platforms the filled state is drawn from two rotated, rounded views instead,
 * sized to match the Material glyph so the outline and fill line up.
 *
 * @example
 * ```tsx
 * import HeartIcon from "@/components/HeartIcon";
 *
 * <HeartIcon filled={isSaved} size={18} color={isSaved ? tokens["color-danger"] : tokens["color-text"]} />
 * ```
 */

import { SymbolView } from "expo-symbols";
import { Platform, View } from "react-native";

import { getHeartShape, styles } from "./HeartIcon.styles";

/**
 * Define the props available for the HeartIcon component.
 */
interface HeartIconProps {
  filled: boolean;
  size: number;
  color: string;
  testID?: string;
}

export default function HeartIcon({
  filled,
  size,
  color,
  testID = "HeartIconTest",
}: HeartIconProps) {
  if (Platform.OS === "ios" || !filled) {
    return (
      <SymbolView
        name={
          filled
            ? { ios: "heart.fill", android: "favorite", web: "favorite" }
            : { ios: "heart", android: "favorite_border", web: "favorite_border" }
        }
        size={size}
        tintColor={color}
        accessible={false}
        testID={testID}
      />
    );
  }

  const shape = getHeartShape(size);
  return (
    <View
      style={[styles.box, { width: size, height: size }]}
      accessible={false}
      pointerEvents="none"
      testID={`${testID}-filled`}
    >
      <View style={shape.heart}>
        <View style={[shape.lobe, shape.leftLobe, { backgroundColor: color }]} />
        <View style={[shape.lobe, shape.rightLobe, { backgroundColor: color }]} />
      </View>
    </View>
  );
}
