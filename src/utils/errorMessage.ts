/**
 * User-facing message for anything a request can reject with
 *
 */

export const errorMessage = (error: unknown): string =>
  error instanceof Error && error.message
    ? error.message
    : "Something went wrong. Please try again.";
