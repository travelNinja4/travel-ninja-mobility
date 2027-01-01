/**
 * Keeps web logins in an HttpOnly cookie, between the browser and the API
 *
 * Server code, run by `src/app/api/auth/[action]+api.ts`. The API returns tokens in
 * the response body, which a page can't store safely: any script on it could read
 * them. So on web the calls that carry a refresh token pass through here. It goes
 * into a cookie that only this server sees, and never reaches the page.
 *
 * iOS and Android call the API directly and use the device's secure storage.
 */

import { env } from "@/constants/env";

const COOKIE = "tn_refresh";
/** Only an upper limit: the API decides when a login really ends. */
const COOKIE_MAX_AGE_S = 90 * 24 * 60 * 60;
/** How long a used refresh token still gets the answer it got the first time. */
const REPLAY_MS = 60_000;

interface ApiReply {
  status: number;
  body: { data?: { refresh_token?: string | null } | null } | null;
}

const replyJson = (status: number, body: unknown, cookie?: string): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      ...(cookie === undefined ? null : { "Set-Cookie": cookie }),
    },
  });

const tokenCookie = (token: string, maxAge = COOKIE_MAX_AGE_S): string =>
  [
    `${COOKIE}=${encodeURIComponent(token)}`,
    "Path=/api/auth",
    `Max-Age=${maxAge}`,
    "HttpOnly",
    "SameSite=Strict",
    // Left out in development, where Safari refuses Secure cookies on http://localhost.
    ...(process.env.NODE_ENV === "production" ? ["Secure"] : []),
  ].join("; ");

const expiredCookie = () => tokenCookie("", 0);

const readToken = (request: Request): string | undefined => {
  const prefix = `${COOKIE}=`;
  const pair = (request.headers.get("Cookie") ?? "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  return pair && decodeURIComponent(pair.slice(prefix.length));
};

const callApi = async (action: string, body: string, request: Request): Promise<ApiReply> => {
  const response = await fetch(`${env.apiUrl}/app/v1/auth/${action}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      // The API names the device from this in its list of active sessions.
      "User-Agent": request.headers.get("User-Agent") ?? "",
    },
    body,
  });
  return { status: response.status, body: await response.json().catch(() => null) };
};

type Refreshes = Map<string, { reply: Promise<ApiReply>; at: number }>;

// On globalThis because the dev server reloads this module for every request.
const shared = globalThis as typeof globalThis & { tnRefreshes?: Refreshes };
const refreshes = (shared.tnRefreshes ??= new Map());

/**
 * The API ends the login when a refresh token is used twice. Reloading the page
 * mid-refresh does exactly that, because the browser never got the new cookie. So
 * a repeat within REPLAY_MS gets the first answer again.
 */
const refreshOnce = (token: string, request: Request): Promise<ApiReply> => {
  const now = Date.now();
  for (const [key, { at }] of refreshes) if (now - at > REPLAY_MS) refreshes.delete(key);

  const known = refreshes.get(token);
  if (known) return known.reply;

  const reply = callApi("refresh", JSON.stringify({ refresh_token: token }), request);
  refreshes.set(token, { reply, at: now });
  const forget = () => refreshes.delete(token);
  reply.then(({ status }) => status >= 300 && forget(), forget);
  return reply;
};

/** Moves the refresh token from the API's answer into the cookie. */
const withCookie = ({ status, body }: ApiReply): Response => {
  const token = body?.data?.refresh_token;
  if (!body || !token) return replyJson(status, body);
  return replyJson(
    status,
    { ...body, data: { ...body.data, refresh_token: null } },
    tokenCookie(token),
  );
};

const fail = (status: number, message: string, cookie?: string) =>
  replyJson(status, { detail: { message } }, cookie);

export const handleSessionRequest = async (request: Request, action: string): Promise<Response> => {
  // Other sites can't send a custom header here, so they can't log anyone in or out.
  if (request.headers.get("X-Client-Platform") !== "web") return fail(403, "Not allowed.");

  const token = readToken(request);
  try {
    switch (action) {
      case "verify-otp":
      case "google":
      case "register":
        return withCookie(await callApi(action, await request.text(), request));

      case "refresh": {
        if (!token) return fail(401, "Please log in again.");
        const reply = await refreshOnce(token, request);
        // Rejected for good. Anything else (e.g. the API is down) keeps the login.
        if (reply.status === 401 || reply.status === 422) {
          return fail(401, "Please log in again.", expiredCookie());
        }
        return withCookie(reply);
      }

      case "logout":
        // Logging out of this browser must work even when the API can't be reached.
        if (token) {
          await callApi(action, JSON.stringify({ refresh_token: token }), request).catch(
            () => null,
          );
        }
        return replyJson(200, { data: null }, expiredCookie());

      default:
        return fail(404, "Not found.");
    }
  } catch {
    return fail(502, "Couldn't reach the server. Check your connection and try again.");
  }
};
