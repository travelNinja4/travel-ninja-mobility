/**
 * Spinner while content loads, or why it could not load with a retry button
 *
 * @example
 * ```tsx
 * import LoadStatus from "@/components/LoadStatus";
 *
 * <LoadStatus label="Loading your trips" error={error} onRetry={reload} />
 * ```
 */

import { ActivityIndicator, Text, View } from "react-native";

import Button from "@/components/Button";
import { tokens } from "@/constants/tokens";

import { styles } from "./LoadStatus.styles";

/**
 * Define the props available for the LoadStatus component.
 */
interface LoadStatusProps {
  /** What is loading, for screen readers. */
  label: string;
  /** Shown with a retry button in place of the spinner. */
  error?: string | null;
  onRetry: () => void;
}

export default function LoadStatus({ label, error, onRetry }: LoadStatusProps) {
  return (
    <View style={styles.container} accessibilityLiveRegion="polite" testID="LoadStatusTest">
      {error ? (
        <>
          <Text style={styles.error} role="alert">
            {error}
          </Text>
          <Button variant="secondary" label="Try again" onPress={onRetry} />
        </>
      ) : (
        <ActivityIndicator color={tokens["color-brand"]} accessibilityLabel={label} />
      )}
    </View>
  );
}
