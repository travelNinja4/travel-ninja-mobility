/**
 * Minus and plus buttons around a count, clamped between a min and max
 *
 * Exposed to screen readers as one adjustable control, so VoiceOver and
 * TalkBack users swipe up/down to change the value.
 *
 * @example
 * ```tsx
 * import QuantityStepper from "@/components/QuantityStepper";
 *
 * <QuantityStepper label="Seats" value={seats} min={1} max={4} onChange={setSeats} />
 * ```
 */

import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { type AccessibilityActionEvent, Pressable, Text, View } from "react-native";

import { tokens } from "@/constants/tokens";

import { ICON_SIZE, styles } from "./QuantityStepper.styles";

/**
 * Define the props available for the QuantityStepper component.
 */
interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  /** Screen-reader name, e.g. "Seats". */
  label: string;
  min?: number;
  max?: number;
  testID?: string;
}

function StepButton({
  icon,
  label,
  disabled,
  onPress,
  testID,
}: {
  icon: SymbolViewProps["name"];
  label: string;
  disabled: boolean;
  onPress: () => void;
  testID: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={6}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.buttonPressed,
        disabled && styles.buttonDisabled,
      ]}
      testID={testID}
    >
      <SymbolView
        name={icon}
        size={ICON_SIZE}
        tintColor={tokens["color-text"]}
        accessible={false}
      />
    </Pressable>
  );
}

export default function QuantityStepper({
  value,
  onChange,
  label,
  min = 1,
  max = Number.POSITIVE_INFINITY,
  testID = "QuantityStepperTest",
}: QuantityStepperProps) {
  const canDecrease = value > min;
  const canIncrease = value < max;
  const decrease = () => canDecrease && onChange(value - 1);
  const increase = () => canIncrease && onChange(value + 1);

  const onAccessibilityAction = (event: AccessibilityActionEvent) => {
    if (event.nativeEvent.actionName === "increment") increase();
    if (event.nativeEvent.actionName === "decrement") decrease();
  };

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: String(value) }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={onAccessibilityAction}
      testID={testID}
    >
      <StepButton
        icon={{ ios: "minus", android: "remove", web: "remove" }}
        label={`Fewer ${label.toLowerCase()}`}
        disabled={!canDecrease}
        onPress={decrease}
        testID={`${testID}-decrease`}
      />
      <Text style={styles.value} testID={`${testID}-value`}>
        {value}
      </Text>
      <StepButton
        icon={{ ios: "plus", android: "add", web: "add" }}
        label={`More ${label.toLowerCase()}`}
        disabled={!canIncrease}
        onPress={increase}
        testID={`${testID}-increase`}
      />
    </View>
  );
}
