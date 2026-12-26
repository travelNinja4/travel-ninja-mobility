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

/** The TravelNinja API's `+<dial code>-<number>` form, e.g. "+91-9876543210". */
export const toApiPhoneNumber = (digits: string, country: PhoneCountry): string =>
  `${country.dialCode}-${digits}`;

/** National digits of an API number, or "" when it belongs to another country. */
export const fromApiPhoneNumber = (phoneNumber: string, country: PhoneCountry): string => {
  const prefix = `${country.dialCode}-`;
  return phoneNumber.startsWith(prefix) ? phoneNumber.slice(prefix.length) : "";
};

/** Readable form for confirmation copy, e.g. "+91 98765 43210". Splits evenly-sized numbers in half. */
export const formatPhoneNumber = (digits: string, country: PhoneCountry): string => {
  const half = digits.length / 2;
  const national =
    digits.length >= 8 && Number.isInteger(half)
      ? `${digits.slice(0, half)} ${digits.slice(half)}`
      : digits;
  return `${country.dialCode} ${national}`;
};
