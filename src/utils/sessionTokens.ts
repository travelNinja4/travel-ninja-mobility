/**
 * Where the login session is kept on web: an HttpOnly cookie, set by our own server
 *
 * iOS and Android resolve `sessionTokens.native.ts` instead.
 *
 * The refresh token lives in that cookie (see `webSession.ts`) and can't be read
 * here. The access token stays in memory: it lasts minutes, and each page load
 * gets a new one through the cookie.
 */

import type { AuthSession } from "@/utils/authApi";

/** Not a token: only records that this browser holds a session cookie. */
const COOKIE_SESSION_KEY = "travelninja.hasSession";

let accessToken: string | null = null;

export const hasSavedSession = async (): Promise<boolean> =>
  localStorage.getItem(COOKIE_SESSION_KEY) === "1";

export const saveSession = async (session: AuthSession): Promise<void> => {
  accessToken = session.access_token ?? null;
  localStorage.setItem(COOKIE_SESSION_KEY, "1");
};

export const clearSession = async (): Promise<void> => {
  accessToken = null;
  localStorage.removeItem(COOKIE_SESSION_KEY);
};

/** Whether forgetting the session here really ends it. Only the server can remove its cookie. */
export const canClearLocally = (): boolean => false;

export const authHeaders = (): Record<string, string> =>
  accessToken ? { Authorization: `Bearer ${accessToken}` } : {};

/** Body for the refresh and logout endpoints: none, the browser attaches the cookie. */
export const refreshBody = async (): Promise<{ refresh_token: string } | undefined> => undefined;

/** Tabs share the cookie and a refresh token works once, so only one tab may refresh at a time. */
export const withRefreshLock = async <T>(task: () => Promise<T>): Promise<T> =>
  // Browsers expose locks on https and localhost only.
  navigator.locks ? await navigator.locks.request("travelninja.refresh", task) : task();
