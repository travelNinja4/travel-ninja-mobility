/**
 * Small pill showing a status label in a success, warning, neutral or danger tone
 *
 * @example
 * ```tsx
 * import StatusBadge from "@/components/StatusBadge";
 *
 * <StatusBadge label="Confirmed" tone="success" />
 * ```
 */

import { Text, View } from "react-native";

import { styles, toneStyles } from "./StatusBadge.styles";

export type StatusBadgeTone = "success" | "warning" | "neutral" | "danger";

/**
 * Define the props available for the StatusBadge component.
 */
interface StatusBadgeProps {
  label: string;
  tone?: StatusBadgeTone;
  testID?: string;
}

export default function StatusBadge({
  label,
  tone = "neutral",
  testID = "StatusBadgeTest",
}: StatusBadgeProps) {
  const { container, text } = toneStyles[tone];
  return (
    <View style={[styles.badge, container]} testID={testID}>
      <Text style={[styles.label, text]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}
