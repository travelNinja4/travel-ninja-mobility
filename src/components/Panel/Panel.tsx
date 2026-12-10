/**
 * White rounded surface that groups related content on a screen
 *
 * @example
 * ```tsx
 * import Panel from "@/components/Panel";
 *
 * export default function Screen() {
 *   return (
 *     <Panel title="Lead traveler">
 *       <TextField label="Full name" value={name} onChangeText={setName} />
 *     </Panel>
 *   );
 * }
 * ```
 */

import type { ReactNode } from "react";
import { type StyleProp, Text, View, type ViewStyle } from "react-native";

import { styles } from "./Panel.styles";

/**
 * Define the props available for the Panel component.
 */
interface PanelProps {
  children: ReactNode;
  /** Optional heading, announced as a header to screen readers. */
  title?: string;
  /** Vertical space between children: "md" for forms, "sm" for dense summaries. */
  spacing?: "sm" | "md";
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export default function Panel({
  children,
  title,
  spacing = "md",
  style,
  testID = "PanelTest",
}: PanelProps) {
  return (
    <View
      style={[styles.container, spacing === "sm" ? styles.spacingSm : styles.spacingMd, style]}
      testID={testID}
    >
      {title ? (
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      {children}
    </View>
  );
}
