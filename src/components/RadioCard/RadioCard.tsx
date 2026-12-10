/**
 * Selectable card with a radio indicator, title and optional description
 *
 * The whole card is the touch target. Group several inside a view with
 * `accessibilityRole="radiogroup"`.
 *
 * @example
 * ```tsx
 * import RadioCard from "@/components/RadioCard";
 *
 * <RadioCard
 *   title="UPI"
 *   description="GPay, PhonePe, Paytm"
 *   selected={method === "upi"}
 *   onPress={() => setMethod("upi")}
 * />
 * ```
 */

import { Pressable, Text, View } from "react-native";

import { styles } from "./RadioCard.styles";

/**
 * Define the props available for the RadioCard component.
 */
interface RadioCardProps {
  title: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  testID?: string;
}

export default function RadioCard({
  title,
  description,
  selected,
  onPress,
  disabled = false,
  testID = "RadioCardTest",
}: RadioCardProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityLabel={description ? `${title}, ${description}` : title}
      accessibilityState={{ selected, checked: selected, disabled }}
      style={({ pressed }) => [
        styles.card,
        selected && styles.cardSelected,
        pressed && !selected && styles.cardPressed,
        disabled && styles.cardDisabled,
      ]}
      testID={testID}
    >
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
    </Pressable>
  );
}
