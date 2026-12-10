/**
 * Pressable call-to-action in primary or secondary style, with optional left/right icons and loading state
 *
 * @example
 * ```tsx
 * import Button from "@/components/Button";
 *
 * export default function Screen() {
 *   return <Button label="Create account" onPress={() => router.push("/register")} />;
 * }
 * ```
 */

import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text } from "react-native";

import { tokens } from "@/constants/tokens";

import { styles } from "./Button.styles";

type ButtonVariant = "primary" | "secondary";

/**
 * Define the props available for the Button component.
 */
interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  /** Rendered before the label, e.g. a provider logo. Hidden while loading. */
  leftIcon?: ReactNode;
  /** Rendered after the label, e.g. a chevron or arrow. Hidden while loading. */
  rightIcon?: ReactNode;
  disabled?: boolean;
  /** Shows a spinner in place of the content and blocks presses. */
  loading?: boolean;
  accessibilityHint?: string;
  testID?: string;
}

export default function Button({
  label,
  onPress,
  variant = "primary",
  leftIcon,
  rightIcon,
  disabled = false,
  loading = false,
  accessibilityHint,
  testID = "ButtonTest",
}: ButtonProps) {
  const isPrimary = variant === "primary";
  const inactive = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : styles.secondary,
        pressed && (isPrimary ? styles.primaryPressed : styles.secondaryPressed),
        disabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={isPrimary ? tokens["color-on-brand"] : tokens["color-brand"]}
          testID={`${testID}-spinner`}
        />
      ) : (
        <>
          {leftIcon}
          <Text style={[styles.label, isPrimary ? styles.primaryLabel : styles.secondaryLabel]}>
            {label}
          </Text>
          {rightIcon}
        </>
      )}
    </Pressable>
  );
}
