/**
 * Six-box one-time-code field backed by a single input, with SMS autofill and paste support
 *
 * One real TextInput (invisible, laid over the boxes) holds the whole code, so
 * the OS one-time-code autofill, paste and backspace behave natively on iOS,
 * Android and the web. The boxes only draw the digits and the active position.
 *
 * @example
 * ```tsx
 * import OtpInput from "@/components/OtpInput";
 *
 * export default function Screen() {
 *   const [code, setCode] = useState("");
 *   return <OtpInput value={code} onChangeText={setCode} onComplete={verify} />;
 * }
 * ```
 */

import { type Ref, useState } from "react";
import { Platform, Text, TextInput, type TextInputInstance, View } from "react-native";

import { otp } from "@/constants/otp";

import { styles } from "./OtpInput.styles";

/**
 * Define the props available for the OtpInput component.
 */
interface OtpInputProps {
  /** Digits entered so far. */
  value: string;
  /** Receives digits only, capped at `length`. */
  onChangeText: (code: string) => void;
  /** Called once the last digit is entered (or a full code is pasted / autofilled). */
  onComplete?: (code: string) => void;
  length?: number;
  /** Turns every box red. The message itself is shown by the parent. */
  hasError?: boolean;
  editable?: boolean;
  autoFocus?: boolean;
  accessibilityLabel?: string;
  ref?: Ref<TextInputInstance>;
  testID?: string;
}

export default function OtpInput({
  value,
  onChangeText,
  onComplete,
  length = otp.length,
  hasError = false,
  editable = true,
  autoFocus = false,
  accessibilityLabel = `Verification code, ${length} digits`,
  ref,
  testID = "OtpInputTest",
}: OtpInputProps) {
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, length - 1);

  const handleChange = (text: string) => {
    const code = text.replace(/\D/g, "").slice(0, length);
    if (code === value) return;
    onChangeText(code);
    if (code.length === length) onComplete?.(code);
  };

  return (
    <View style={styles.container} testID={testID}>
      {Array.from({ length }, (_, index) => (
        <View
          key={index}
          style={[
            styles.box,
            focused && editable && index === activeIndex && styles.boxActive,
            hasError && styles.boxError,
            !editable && styles.boxDisabled,
          ]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Text style={styles.digit}>{value[index] ?? ""}</Text>
        </View>
      ))}

      <TextInput
        ref={ref}
        value={value}
        onChangeText={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={editable}
        autoFocus={autoFocus}
        // No maxLength: it would cut a pasted "Your code is 123456" before the digits are pulled out.
        keyboardType="number-pad"
        inputMode="numeric"
        textContentType="oneTimeCode"
        autoComplete={Platform.OS === "android" ? "sms-otp" : "one-time-code"}
        caretHidden
        contextMenuHidden={false}
        selectionColor="transparent"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={hasError ? "The code is incorrect" : undefined}
        style={styles.input}
        testID={`${testID}-input`}
      />
    </View>
  );
}
