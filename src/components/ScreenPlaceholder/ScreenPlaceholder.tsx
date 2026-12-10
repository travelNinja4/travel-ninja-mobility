/**
 * Temporary body for a tab screen until its real UI is built
 *
 * Sets up what every tab screen needs (top safe area, scroll, centred
 * content column) so the real screens can start from the same frame.
 *
 * @example
 * ```tsx
 * import ScreenPlaceholder from "@/components/ScreenPlaceholder";
 *
 * export default function TripsScreen() {
 *   return <ScreenPlaceholder title="Trips" description="Your upcoming and past bookings." />;
 * }
 * ```
 */

import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { tokens } from "@/constants/tokens";

import { styles } from "./ScreenPlaceholder.styles";

/**
 * Define the props available for the ScreenPlaceholder component.
 */
interface ScreenPlaceholderProps {
  title: string;
  description?: string;
  /** Pad for the status bar. Turn off when a navigation header already does. */
  withTopInset?: boolean;
  testID?: string;
}

export default function ScreenPlaceholder({
  title,
  description,
  withTopInset = true,
  testID = "ScreenPlaceholderTest",
}: ScreenPlaceholderProps) {
  const insets = useSafeAreaInsets();
  const paddingTop = (withTopInset ? insets.top : 0) + tokens["space-4"];

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.scroll, { paddingTop }]}
      testID={testID}
    >
      <View style={styles.content}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
    </ScrollView>
  );
}
