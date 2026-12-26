/**
 * Round surface button holding a single icon, with an optional unread dot
 *
 * @example
 * ```tsx
 * import IconButton from "@/components/IconButton";
 *
 * <IconButton
 *   icon={{ ios: "bell", android: "notifications", web: "notifications" }}
 *   label="Notifications"
 *   showDot
 *   onPress={() => router.push("/notifications")}
 * />
 * ```
 */

import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { Pressable, View } from "react-native";

import { tokens } from "@/constants/tokens";

import { ICON_SIZE, styles } from "./IconButton.styles";

/**
 * Define the props available for the IconButton component.
 */
interface IconButtonProps {
  icon: SymbolViewProps["name"];
  /** Screen-reader name; the button has no visible text. */
  label: string;
  onPress: () => void;
  /** Small red dot in the corner, e.g. unread notifications. */
  showDot?: boolean;
  accessibilityHint?: string;
  testID?: string;
}

export default function IconButton({
  icon,
  label,
  onPress,
  showDot = false,
  accessibilityHint,
  testID = "IconButtonTest",
}: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      testID={testID}
      hitSlop={4}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <SymbolView
        name={icon}
        size={ICON_SIZE}
        tintColor={tokens["color-text"]}
        accessible={false}
      />
      {showDot ? <View style={styles.dot} testID={`${testID}-dot`} /> : null}
    </Pressable>
  );
}
