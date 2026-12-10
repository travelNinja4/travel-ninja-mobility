/**
 * Sanitising and validating national mobile numbers
 *
 */

import type { PhoneCountry } from "@/constants/phoneCountry";

/**
 * Reduces typed or pasted text to at most `nationalLength` national digits.
 * Handles pastes like "+91 98765 43210" or "098765 43210" by dropping the dial
 * code or trunk 0 when the input is longer than a national number.
 */
export const sanitizePhoneNumber = (text: string, country: PhoneCountry): string => {
  let digits = text.replace(/\D/g, "");
  const dialDigits = country.dialCode.replace(/\D/g, "");

  if (digits.length > country.nationalLength && digits.startsWith(dialDigits)) {
    digits = digits.slice(dialDigits.length);
  }
  if (digits.length > country.nationalLength && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits.slice(0, country.nationalLength);
};

export const isValidPhoneNumber = (digits: string, country: PhoneCountry): boolean =>
  country.mobilePattern.test(digits);

/** E.164 form (e.g. "+919876543210"), the format auth providers expect. */
export const toE164 = (digits: string, country: PhoneCountry): string =>
  `${country.dialCode}${digits}`;
