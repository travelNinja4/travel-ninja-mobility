/**
 * Country used for mobile-number sign-in: flag, dial code and national number rules
 *
 */

export interface PhoneCountry {
  /** ISO 3166-1 alpha-2 code. */
  iso: string;
  /** With the leading `+`, as shown in the field prefix. */
  dialCode: string;
  /** Digits in a national mobile number, without the dial code or trunk 0. */
  nationalLength: number;
  /** Full-match pattern for a valid national mobile number. */
  mobilePattern: RegExp;
}

// India mobile numbers are 10 digits and start with 6–9.
export const phoneCountry: PhoneCountry = {
  iso: "IN",
  dialCode: "+91",
  nationalLength: 10,
  mobilePattern: /^[6-9]\d{9}$/,
};
