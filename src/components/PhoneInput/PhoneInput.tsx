/**
 * Labelled mobile-number field with a country dial-code prefix that keeps only national digits
 *
 * A TextField with the phone keyboard, autofill hints and sanitising preset; it
 * adds no styles of its own, so it always matches the other form fields.
 *
 * @example
 * ```tsx
 * import PhoneInput from "@/components/PhoneInput";
 * import { phoneCountry } from "@/constants/phoneCountry";
 *
 * export default function Screen() {
 *   const [phone, setPhone] = useState("");
 *   return <PhoneInput country={phoneCountry} value={phone} onChangeText={setPhone} />;
 * }
 * ```
 */

import TextField, { type TextFieldProps } from "@/components/TextField";
import type { PhoneCountry } from "@/constants/phoneCountry";
import { sanitizePhoneNumber } from "@/utils/phoneNumber";

/**
 * Define the props available for the PhoneInput component.
 */
interface PhoneInputProps extends Omit<
  TextFieldProps,
  "label" | "prefix" | "value" | "onChangeText"
> {
  country: PhoneCountry;
  /** National digits only, without the dial code. */
  value: string;
  /** Receives sanitised national digits, never the raw text. */
  onChangeText: (digits: string) => void;
  label?: string;
}

export default function PhoneInput({
  country,
  value,
  onChangeText,
  label = "Mobile number",
  placeholder = "Enter mobile number",
  testID = "PhoneInputTest",
  ...fieldProps
}: PhoneInputProps) {
  return (
    // No maxLength: it would truncate a pasted "+91 …" before sanitising could strip the prefix.
    <TextField
      label={label}
      prefix={country.dialCode}
      value={value}
      onChangeText={(text) => onChangeText(sanitizePhoneNumber(text, country))}
      placeholder={placeholder}
      keyboardType="phone-pad"
      inputMode="tel"
      textContentType="telephoneNumber"
      autoComplete="tel-national"
      returnKeyType="done"
      submitBehavior="blurAndSubmit"
      accessibilityHint={`${country.nationalLength} digit number`}
      testID={testID}
      {...fieldProps}
    />
  );
}
