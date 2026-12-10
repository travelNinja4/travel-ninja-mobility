/**
 * Pinned bottom bar with an optional total and the booking call to action
 *
 * Spans the full window, but its content is held to the same width as the
 * booking column, so on tablets and desktop the button lines up with the form
 * instead of stretching edge to edge.
 *
 * @example
 * ```tsx
 * import BookingFooter from "@/components/BookingFooter";
 *
 * <BookingFooter summaryLabel="Total" summaryValue="₹25,000" label="Continue" onPress={next} />
 * ```
 */

import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "@/components/Button";
import { tokens } from "@/constants/tokens";

import { styles } from "./BookingFooter.styles";

/**
 * Define the props available for the BookingFooter component.
 */
interface BookingFooterProps {
  label: string;
  onPress: () => void;
  /** Small caption above the value, e.g. "Total" or "2 seats". */
  summaryLabel?: string;
  /** Shown next to the button when given, e.g. "₹25,000". */
  summaryValue?: string;
  disabled?: boolean;
  loading?: boolean;
  accessibilityHint?: string;
  testID?: string;
}

export default function BookingFooter({
  label,
  onPress,
  summaryLabel,
  summaryValue,
  disabled,
  loading,
  accessibilityHint,
  testID = "BookingFooterTest",
}: BookingFooterProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom, tokens["space-3"]) }]}
      testID={testID}
    >
      <View style={styles.inner}>
        {summaryValue ? (
          <View style={styles.summary} accessible testID={`${testID}-summary`}>
            {summaryLabel ? <Text style={styles.summaryLabel}>{summaryLabel}</Text> : null}
            <Text style={styles.summaryValue}>{summaryValue}</Text>
          </View>
        ) : null}
        <View style={styles.button}>
          <Button
            label={label}
            onPress={onPress}
            disabled={disabled}
            loading={loading}
            accessibilityHint={accessibilityHint}
            testID={`${testID}-button`}
          />
        </View>
      </View>
    </View>
  );
}
