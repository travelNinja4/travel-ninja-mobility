/**
 * Row of mutually exclusive options, one selected at a time
 *
 * Used instead of a dropdown for short choices (two or three options): every
 * option is visible and one tap away, which suits touch better than a picker.
 *
 * @example
 * ```tsx
 * import SegmentedControl from "@/components/SegmentedControl";
 *
 * <SegmentedControl
 *   label="Age group"
 *   options={[{ value: "adult", label: "Adult" }, { value: "child", label: "Child (5–12)" }]}
 *   value={ageGroup}
 *   onChange={setAgeGroup}
 * />
 * ```
 */

import { Pressable, Text, View } from "react-native";

import { styles } from "./SegmentedControl.styles";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

/**
 * Define the props available for the SegmentedControl component.
 */
interface SegmentedControlProps<T extends string> {
  label: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  testID?: string;
}

export default function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  testID = "SegmentedControlTest",
}: SegmentedControlProps<T>) {
  return (
    <View style={styles.container} testID={testID}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.track} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected, checked: selected }}
              style={({ pressed }) => [
                styles.option,
                selected && styles.optionSelected,
                pressed && !selected && styles.optionPressed,
              ]}
              testID={`${testID}-${option.value}`}
            >
              <Text
                style={[styles.optionLabel, selected && styles.optionLabelSelected]}
                numberOfLines={1}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
