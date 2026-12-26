/**
 * Full-bleed photo with a bottom gradient, eyebrow and headline laid over it
 *
 * @example
 * ```tsx
 * import HeroMedia from "@/components/HeroMedia";
 *
 * export default function Screen() {
 *   return (
 *     <HeroMedia
 *       source={{ uri: "https://images.unsplash.com/..." }}
 *       eyebrow="TravelNinja"
 *       title="Tours from trusted agencies, in one place"
 *       height={360}
 *     />
 *   );
 * }
 * ```
 */

import { Image, type ImageSource } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { styles } from "./HeroMedia.styles";

/**
 * Define the props available for the HeroMedia component.
 */
interface HeroMediaProps {
  source: ImageSource | number;
  title: string;
  eyebrow?: string;
  height: number;
}

export default function HeroMedia({ source, title, eyebrow, height }: HeroMediaProps) {
  return (
    <View style={[styles.container, { height }]} testID="HeroMediaTest">
      {/* Decorative: the headline carries the meaning, so the photo is hidden from screen readers. */}
      <Image
        source={source}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={250}
        cachePolicy="memory-disk"
        priority="high"
        accessible={false}
      />
      <View style={styles.overlay} pointerEvents="none" />
      <View style={styles.copy}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      </View>
    </View>
  );
}
