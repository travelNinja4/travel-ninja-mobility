/**
 * Pressable call-to-action in primary, secondary, ghost (text-only) or danger style, with optional left/right icons and loading state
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

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const VARIANT_STYLES = {
  primary: {
    container: styles.primary,
    pressed: styles.primaryPressed,
    label: styles.primaryLabel,
  },
  secondary: {
    container: styles.secondary,
    pressed: styles.secondaryPressed,
    label: styles.secondaryLabel,
  },
  ghost: { container: styles.ghost, pressed: styles.ghostPressed, label: styles.ghostLabel },
  danger: { container: styles.danger, pressed: styles.dangerPressed, label: styles.dangerLabel },
} as const;

const SPINNER_COLORS: Record<ButtonVariant, string> = {
  primary: tokens["color-on-brand"],
  secondary: tokens["color-brand"],
  ghost: tokens["color-brand"],
  danger: tokens["color-danger"],
};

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
  const inactive = disabled || loading;
  const variantStyles = VARIANT_STYLES[variant];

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
        variantStyles.container,
        pressed && variantStyles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={SPINNER_COLORS[variant]} testID={`${testID}-spinner`} />
      ) : (
        <>
          {leftIcon}
          <Text style={[styles.label, variantStyles.label]}>{label}</Text>
          {rightIcon}
        </>
      )}
    </Pressable>
  );
}
