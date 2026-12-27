/**
 * User-facing message for anything a request can reject with
 *
 */

import { ApiError } from "@/utils/apiClient";

export const errorMessage = (error: unknown): string =>
  error instanceof Error && error.message
    ? error.message
    : "Something went wrong. Please try again.";

/**
 * Swaps an API error's message for screen copy, by error code. `invalidBody`
 * replaces a 422's raw validator text, which isn't meant for users.
 */
export const withFriendlyMessage = async <T>(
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
        throw new ApiError(friendly, error.status, error.code, error.retryAfter, error.details);
      }
    }
    throw error;
  }
};
