/**
 * Mobile login OTP rules: code length and resend cooldown
 *
 */

export const otp = {
  /** Digits in the code the API sends (and accepts). */
  length: 6,
  /** Seconds before "Resend code" unlocks. The API refuses a second code any sooner. */
  resendCooldownSeconds: 60,
  /** Wrong tries after which the API locks a code; only a new one works then. */
  maxAttempts: 5,
} as const;
