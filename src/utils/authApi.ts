/**
 * Auth endpoints of the TravelNinja app API: login OTP, sign-up
 *
 * Errors are re-thrown as `ApiError`s whose `message` is ready to show the user:
 * known API error codes get copy written for the screen, anything else keeps the
 * server's (or the client's network) message.
 *
 */

import { ApiError, apiRequest } from "@/utils/apiClient";

export interface SessionUser {
  user_id: number;
  email: string;
  role: "customer" | "agency";
  fullName: string;
}

/** Login, sign-up and refresh all answer with this. */
export interface AuthSession {
  user: SessionUser;
  access_token?: string | null;
  /** Never here on web, where it stays in an HttpOnly cookie. */
  refresh_token?: string | null;
}

/** A verified number with no account yet. */
export interface PendingSignup {
  /** Proves the number was verified; valid for 15 minutes. */
  token: string;
  /** `+<dial code>-<number>`, e.g. "+91-9876543210". */
  phoneNumber: string;
}

export type VerifyOtpResult = { session: AuthSession } | { signup: PendingSignup };

export type Gender = "male" | "female";

export interface SignupDetails {
  fullName: string;
  email: string;
  gender: Gender;
  city: string;
}

type VerifyOtpResponse =
  | ({ isNewUser: false } & AuthSession)
  | { isNewUser: true; signupToken: string; phoneNumber: string };

const INVALID_PHONE_NUMBER = "That doesn't look like a valid mobile number.";

const SEND_OTP_ERRORS: Record<string, string> = {
  INVALID_PHONE_NUMBER,
  OTP_RESEND_COOLDOWN: "We just sent you a code. Please wait before asking for another.",
  TOO_MANY_OTP_REQUESTS: "Too many attempts, please try again later.",
  OTP_SEND_FAILED: "We couldn't send the code right now. Please try again in a moment.",
};

const VERIFY_OTP_ERRORS: Record<string, string> = {
  INVALID_PHONE_NUMBER,
  INVALID_OTP: "That code is wrong or has expired. Check it or request a new one.",
  TOO_MANY_OTP_ATTEMPTS: "Too many wrong codes, please try again later.",
};

const REGISTER_ERRORS: Record<string, string> = {
  INVALID_SIGNUP_TOKEN: "Your verification has expired. Please verify your number again.",
  ACCOUNT_EXISTS: "This number already has an account. Please log in instead.",
  EMAIL_EXISTS: "Another account already uses this email.",
};

/** `invalidBody` replaces a 422's raw validator text, which isn't meant for users. */
const withFriendlyMessage = async <T>(
  request: Promise<T>,
  messages: Record<string, string>,
  invalidBody: string,
): Promise<T> => {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError) {
      const friendly =
        (error.code && messages[error.code]) || (error.status === 422 ? invalidBody : undefined);
      if (friendly) {
        throw new ApiError(friendly, error.status, error.code, error.retryAfter);
      }
    }
    throw error;
  }
};

/**
 * Step 1: texts a one-time code to the number, whether or not it has an account.
 * Calling it again replaces the previous code (it's how "Resend code" works).
 *
 * @param phoneNumber In the API's `+<dial code>-<number>` form; see `toApiPhoneNumber`.
 */
export const sendLoginOtp = async (phoneNumber: string): Promise<void> => {
  await withFriendlyMessage(
    apiRequest("/app/v1/auth/send-otp", { method: "POST", body: { phoneNumber } }),
    SEND_OTP_ERRORS,
    INVALID_PHONE_NUMBER,
  );
};

/**
 * Step 2: checks the code. Resolves to a session for an existing customer, or to
 * a pending sign-up when the number has no account.
 */
export const verifyLoginOtp = async (
  phoneNumber: string,
  otp: string,
): Promise<VerifyOtpResult> => {
  const result = await withFriendlyMessage(
    apiRequest<VerifyOtpResponse>("/app/v1/auth/verify-otp", {
      method: "POST",
      body: { phoneNumber, otp },
    }),
    VERIFY_OTP_ERRORS,
    VERIFY_OTP_ERRORS.INVALID_OTP,
  );

  if (result.isNewUser) {
    return { signup: { token: result.signupToken, phoneNumber: result.phoneNumber } };
  }
  const { user, access_token, refresh_token } = result;
  return { session: { user, access_token, refresh_token } };
};

/** Step 3, new numbers only: creates the account and signs it in. */
export const registerCustomer = (
  signupToken: string,
  details: SignupDetails,
): Promise<AuthSession> =>
  withFriendlyMessage(
    apiRequest<AuthSession>("/app/v1/auth/register", {
      method: "POST",
      body: { signupToken, ...details },
    }),
    REGISTER_ERRORS,
    "Some details aren't valid. Please check them and try again.",
  );
