/**
 * API requests for a logged-in user: adds the access token, refreshes it on 401 and retries once
 *
 * A refresh token works once and reusing it signs the user out, so every caller
 * shares one in-flight refresh.
 *
 * @example
 * ```ts
 * const tours = await authRequest<Tour[]>("/app/v1/tours");
 * ```
 */

import { ApiError, apiRequest, type ApiRequestOptions } from "@/utils/apiClient";
import type { AuthSession } from "@/utils/authApi";
import { authHeaders, refreshBody, saveSession, withRefreshLock } from "@/utils/sessionTokens";

let refreshing: Promise<AuthSession> | null = null;
let onSessionEnded: () => Promise<void> = async () => {};

/** Called when the server says the session is over. Set by the session store. */
export const setSessionEndedHandler = (handler: () => Promise<void>): void => {
  onSessionEnded = handler;
};

const hasStatus = (error: unknown, ...statuses: number[]): boolean =>
  error instanceof ApiError && statuses.includes(error.status);

/** Swaps the refresh token for a new pair, joining a refresh that is already running. */
export const refreshSession = (): Promise<AuthSession> => {
  refreshing ??= withRefreshLock(async () => {
    const session = await apiRequest<AuthSession>("/app/v1/auth/refresh", {
      method: "POST",
      body: await refreshBody(),
    });
    await saveSession(session);
    return session;
  })
    .catch(async (error: unknown) => {
      // 401: the token was rejected. 422: there was no token to send. Neither can recover;
      // being offline, a timeout or a 5xx can, so those keep the session.
      if (hasStatus(error, 401, 422)) await onSessionEnded();
      throw error;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

/** Waits out a running refresh, whatever its outcome, so logout revokes the newest token. */
export const settleRefresh = async (): Promise<void> => {
  await refreshing?.catch(() => undefined);
};

export const authRequest = async <T = null>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> => {
  const send = (auth: Record<string, string>) =>
    apiRequest<T>(path, { ...options, headers: { ...options.headers, ...auth } });

  if (refreshing) await refreshing;
  const auth = authHeaders();
  try {
    return await send(auth);
  } catch (error) {
    if (!hasStatus(error, 401)) throw error;
    // A slow response can arrive after another request already refreshed; just retry then.
    if (auth.Authorization === authHeaders().Authorization) await refreshSession();
    return send(authHeaders());
  }
};
