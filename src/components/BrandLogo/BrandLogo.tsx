/**
 * TravelNinja map mark and wordmark, with an optional line underneath such as a greeting
 *
 * @example
 * ```tsx
 * import BrandLogo from "@/components/BrandLogo";
 *
 * <BrandLogo subtitle="Hi, Sneha" />
 * ```
 */

import { SymbolView } from "expo-symbols";
import { Text, View } from "react-native";

import { tokens } from "@/constants/tokens";

import { MARK_ICON_SIZE, styles } from "./BrandLogo.styles";

/**
 * Define the props available for the BrandLogo component.
 */
interface BrandLogoProps {
  subtitle?: string;
  testID?: string;
}

export default function BrandLogo({ subtitle, testID = "BrandLogoTest" }: BrandLogoProps) {
  return (
    <View style={styles.container} testID={testID}>
      <View style={styles.mark}>
        <SymbolView
          name={{ ios: "map", android: "map", web: "map" }}
          size={MARK_ICON_SIZE}
          tintColor={tokens["color-on-brand"]}
          accessible={false}
        />
      </View>
      <View>
        <Text style={styles.name} accessibilityRole="header">
          TravelNinja
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}
