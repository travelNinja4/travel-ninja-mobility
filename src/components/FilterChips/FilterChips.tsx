/**
 * Horizontally scrollable row of pill chips for picking one filter
 *
 * Exposed as a tab list, since each chip swaps the list shown below it. An
 * optional count sits inside each chip. The row scrolls sideways when the
 * chips don't fit, so long labels or extra filters never wrap or squash.
 *
 * @example
 * ```tsx
 * import FilterChips from "@/components/FilterChips";
 *
 * <FilterChips
 *   label="Trip status"
 *   options={[{ value: "upcoming", label: "Upcoming", count: 2 }, { value: "past", label: "Past" }]}
 *   value={filter}
 *   onChange={setFilter}
 * />
 * ```
 */

import { Pressable, ScrollView, Text, View } from "react-native";

import { styles } from "./FilterChips.styles";

export interface FilterChipOption<T extends string> {
  value: T;
  label: string;
  /** Shown inside the chip when set. */
  count?: number;
}

/**
 * Define the props available for the FilterChips component.
 */
interface FilterChipsProps<T extends string> {
  /** Accessible name for the group. */
  label: string;
  options: readonly FilterChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  testID?: string;
}

export default function FilterChips<T extends string>({
  label,
  options,
  value,
  onChange,
  testID = "FilterChipsTest",
}: FilterChipsProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      accessibilityRole="tablist"
      accessibilityLabel={label}
      testID={testID}
    >
      {options.map((option) => {
        const selected = option.value === value;
        const hasCount = option.count !== undefined;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityLabel={hasCount ? `${option.label}, ${option.count}` : option.label}
            accessibilityState={{ selected }}
            hitSlop={{ top: 6, bottom: 6 }}
            style={({ pressed }) => [
              styles.chip,
              selected && styles.chipSelected,
              pressed && !selected && styles.chipPressed,
            ]}
            testID={`${testID}-${option.value}`}
          >
            <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>
              {option.label}
            </Text>
            {hasCount && (
              <View style={[styles.count, selected && styles.countSelected]}>
                <Text style={[styles.countText, selected && styles.countTextSelected]}>
                  {option.count}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
