/**
 * Segmented progress bar showing the current step of the booking flow
 *
 * Steps up to and including the current one are filled. Screen readers hear
 * "Step 2 of 3" rather than three unlabeled bars.
 *
 * @example
 * ```tsx
 * import BookingSteps from "@/components/BookingSteps";
 *
 * <BookingSteps current={2} total={3} />
 * ```
 */

import { View } from "react-native";

import { styles } from "./BookingSteps.styles";

/**
 * Define the props available for the BookingSteps component.
 */
interface BookingStepsProps {
  /** 1-based. */
  current: number;
  total: number;
  testID?: string;
}

export default function BookingSteps({
  current,
  total,
  testID = "BookingStepsTest",
}: BookingStepsProps) {
  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${current} of ${total}`}
      accessibilityValue={{ min: 1, max: total, now: current }}
      testID={testID}
    >
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={[styles.segment, i < current && styles.segmentDone]}
          testID={`${testID}-segment-${i + 1}${i < current ? "-done" : ""}`}
        />
      ))}
    </View>
  );
}
