/**
 * Fetch wrapper for the TravelNinja API: base URL, JSON body, timeout and typed ApiError for non-2xx responses
 *
 * Every endpoint answers with the same envelope (`{ success, message, timestamp, data }`);
 * `apiRequest` unwraps it and resolves to `data`. Anything that isn't a 2xx response —
 * an HTTP error, a timeout or no network — rejects with an `ApiError`, so callers
 * handle one error type.
 *
 * @example
 * ```ts
 * const tours = await apiRequest<Tour[]>("/app/v1/tours");
 * await apiRequest("/app/v1/auth/send-otp", { method: "POST", body: { phoneNumber } });
 * ```
 */

import { Platform } from "react-native";

import { env } from "@/constants/env";

const isWeb = Platform.OS === "web";

// On web these go through our own server, which keeps the refresh token in a cookie; see webSession.ts.
const SESSION_PATH = /^\/app\/v1\/auth\/(verify-otp|google|register|refresh|logout)$/;

const urlFor = (path: string): string => {
  const action = isWeb && SESSION_PATH.exec(path)?.[1];
  return action ? `/api/auth/${action}` : `${env.apiUrl}${path}`;
};

// Generous because the Render-hosted backend sleeps when idle and can take ~50s to wake.
const DEFAULT_TIMEOUT_MS = 60_000;

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  timestamp: string;
  data: T;
}

/** `status` 0 means the request never got an HTTP response (offline, DNS, timeout). */
export class ApiError extends Error {
  readonly status: number;
  /** Machine-readable code from the API, e.g. "ACCOUNT_NOT_FOUND", when it sends one. */
  readonly code?: string;
  /** Seconds to wait before trying again, when the API says. */
  readonly retryAfter?: number;
  /** Extra facts about the error, e.g. `{ seatsLeft: 2 }`. Unchecked, so narrow before use. */
  readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    status: number,
    code?: string,
    retryAfter?: number,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
    this.details = details;
  }
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Serialised as JSON. */
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  /** Cancels the request when its answer is no longer wanted. */
  signal?: AbortSignal;
}

/**
 * Error bodies the backend (FastAPI) sends:
 *   business errors   { detail: { success: false, message, error_code, details? } }
 *   validation (422)  { detail: [{ loc, msg, type, ... }] }
 * A top-level `{ message, error_code }` is accepted too, in case an endpoint skips the `detail` wrapper.
 */
type ErrorFields = {
  message?: unknown;
  error_code?: unknown;
  details?: Record<string, unknown> | null;
};
type ErrorBody = ErrorFields & { detail?: unknown };

const asString = (value: unknown): string | undefined =>
  typeof value === "string" && value.length > 0 ? value : undefined;

const parseErrorBody = (
  body: unknown,
): Partial<Pick<ApiError, "code" | "message" | "retryAfter" | "details">> => {
  if (!body || typeof body !== "object") return {};
  const { detail, ...top } = body as ErrorBody;

  if (Array.isArray(detail)) {
    return { message: asString((detail[0] as { msg?: unknown } | undefined)?.msg) };
  }
  if (typeof detail === "string") return { message: asString(detail) };

  const fields: ErrorFields = detail && typeof detail === "object" ? detail : top;
  const retryAfter = fields.details?.retryAfter;
  return {
    code: asString(fields.error_code),
    message: asString(fields.message),
    retryAfter: typeof retryAfter === "number" ? retryAfter : undefined,
    details: fields.details ?? undefined,
  };
};

const readJson = async (response: Response): Promise<unknown> => {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
};

export const apiRequest = async <T = null>(
  path: string,
  { method = "GET", body, headers, timeoutMs = DEFAULT_TIMEOUT_MS, signal }: ApiRequestOptions = {},
): Promise<T> => {
  // Manual controller rather than AbortSignal.timeout(), which Hermes doesn't ship everywhere.
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, timeoutMs);
  // Joined by hand for the same reason: AbortSignal.any() isn't everywhere either.
  if (signal?.aborted) abort();
  signal?.addEventListener("abort", abort);

  let response: Response;
  try {
    response = await fetch(urlFor(path), {
      method,
      // Only our own web server uses a cookie; the API gets a token header everywhere.
      credentials: isWeb ? "same-origin" : "omit",
      headers: {
        Accept: "application/json",
        // Our web server insists on this, which keeps other sites from calling it.
        "X-Client-Platform": isWeb ? "web" : "mobile",
        ...(body === undefined ? null : { "Content-Type": "application/json" }),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    if (signal?.aborted) throw new ApiError("Request cancelled.", 0);
    throw new ApiError(
      controller.signal.aborted
        ? "The server took too long to respond. Please try again."
        : "Couldn't reach the server. Check your connection and try again.",
      0,
    );
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }

  const json = await readJson(response);
  if (!response.ok) {
    const { code, message, retryAfter, details } = parseErrorBody(json);
    throw new ApiError(
      message ?? "Something went wrong. Please try again.",
      response.status,
      code,
      retryAfter,
      details,
    );
  }
  return (json as ApiEnvelope<T> | undefined)?.data as T;
};
