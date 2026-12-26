/**
 * One tab button with icon and label, styled for the bottom bar or the wide-layout header, highlighted when focused
 *
 * Meant to be the child of an `expo-router/ui` `<TabTrigger asChild>`, which
 * supplies `isFocused`, `onPress` and the web `href`.
 *
 * @example
 * ```tsx
 * import { TabTrigger } from "expo-router/ui";
 * import TabBarItem from "@/components/TabBarItem";
 *
 * <TabTrigger name="explore" asChild>
 *   <TabBarItem label="Explore" icon={{ ios: "house", android: "home", web: "home" }} />
 * </TabTrigger>
 * ```
 */

import type { TabTriggerSlotProps } from "expo-router/ui";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { Pressable, Text } from "react-native";

import { tokens } from "@/constants/tokens";

import { BOTTOM_ICON_SIZE, HEADER_ICON_SIZE, styles } from "./TabBarItem.styles";

export type TabBarItemVariant = "bottom" | "header";

/**
 * Define the props available for the TabBarItem component.
 */
// `ref` is left out of the type only: expo-router types it against the View
// component rather than RN 0.88's element, but TabTrigger's slot still passes
// it through the spread below at runtime.
interface TabBarItemProps extends Omit<TabTriggerSlotProps, "style" | "children" | "ref"> {
  label: string;
  icon: SymbolViewProps["name"];
  /** Icon while focused; defaults to `icon`. */
  activeIcon?: SymbolViewProps["name"];
  variant?: TabBarItemVariant;
}

export default function TabBarItem({
  label,
  icon,
  activeIcon = icon,
  variant = "bottom",
  isFocused = false,
  testID = "TabBarItemTest",
  ...pressableProps
}: TabBarItemProps) {
  const isBottom = variant === "bottom";
  const color = isFocused
    ? tokens["color-brand"]
    : isBottom
      ? tokens["color-text-muted"]
      : tokens["color-text-secondary"];

  return (
    <Pressable
      {...pressableProps}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: isFocused }}
      testID={testID}
      style={({ pressed }) => [
        isBottom ? styles.bottom : styles.header,
        !isBottom && isFocused && styles.headerFocused,
        pressed && styles.pressed,
      ]}
    >
      <SymbolView
        name={isFocused ? activeIcon : icon}
        size={isBottom ? BOTTOM_ICON_SIZE : HEADER_ICON_SIZE}
        tintColor={color}
        accessible={false}
      />
      <Text style={[isBottom ? styles.bottomLabel : styles.headerLabel, { color }]}>{label}</Text>
    </Pressable>
  );
}
