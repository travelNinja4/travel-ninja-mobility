/**
 * Labelled single-line text input with focus, error and disabled states, plus an optional inline prefix
 *
 * Every other TextInput prop (keyboardType, autoComplete, secureTextEntry, …) is
 * passed straight through, so one component covers name, email, phone and password.
 *
 * @example
 * ```tsx
 * import TextField from "@/components/TextField";
 *
 * export default function Screen() {
 *   const [email, setEmail] = useState("");
 *   return (
 *     <TextField
 *       label="Email"
 *       value={email}
 *       onChangeText={setEmail}
 *       keyboardType="email-address"
 *       autoComplete="email"
 *       autoCapitalize="none"
 *     />
 *   );
 * }
 * ```
 */

import { type Ref, useImperativeHandle, useRef, useState } from "react";
import {
  Pressable,
  Text,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
  View,
} from "react-native";

import { tokens } from "@/constants/tokens";

import { styles } from "./TextField.styles";

/**
 * Define the props available for the TextField component.
 */
export interface TextFieldProps extends Omit<TextInputProps, "style"> {
  label: string;
  /** Replaces the hint and turns the border red. */
  error?: string;
  /** Fixed text before the value, e.g. a dial code. Not part of `value`. */
  prefix?: string;
  ref?: Ref<TextInputInstance>;
  testID?: string;
}

export default function TextField({
  label,
  error,
  prefix,
  ref,
  editable = true,
  onFocus,
  onBlur,
  accessibilityLabel,
  testID = "TextFieldTest",
  ...inputProps
}: TextFieldProps) {
  const inputRef = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);
  const multiline = !!inputProps.multiline;

  // Parents get the real TextInput (focus/blur/clear) while we keep our own handle
  // for focusing it when the prefix or padding is tapped.
  useImperativeHandle(ref, () => inputRef.current as TextInputInstance);

  return (
    <View style={styles.container} testID={testID}>
      <Text style={styles.label}>{label}</Text>

      <Pressable
        onPress={() => inputRef.current?.focus()}
        disabled={!editable}
        accessible={false}
        style={[
          styles.field,
          multiline && styles.fieldMultiline,
          focused && styles.fieldFocused,
          !!error && styles.fieldError,
          !editable && styles.fieldDisabled,
        ]}
      >
        {prefix ? (
          <Text style={styles.prefix} accessibilityElementsHidden importantForAccessibility="no">
            {prefix}
          </Text>
        ) : null}
        <TextInput
          ref={inputRef}
          editable={editable}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          placeholderTextColor={tokens["color-text-muted"]}
          cursorColor={tokens["color-brand"]}
          selectionColor={tokens["color-brand"]}
          accessibilityLabel={accessibilityLabel ?? (prefix ? `${label}, ${prefix}` : label)}
          textAlignVertical={multiline ? "top" : undefined}
          style={[
            styles.input,
            multiline && styles.inputMultiline,
            !editable && styles.inputDisabled,
          ]}
          testID={`${testID}-input`}
          {...inputProps}
        />
      </Pressable>

      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite" role="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
