/**
 * Mobile login OTP rules: code length and resend cooldown
 *
 */

export const otp = {
  /** Digits in the code the API sends (and accepts). */
  length: 6,
  /** Seconds before "Resend code" unlocks, so a slow SMS isn't overtaken by a second one. */
  resendCooldownSeconds: 30,
} as const;
