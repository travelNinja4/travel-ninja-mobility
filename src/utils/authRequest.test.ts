import * as SecureStore from "expo-secure-store";

import { authRequest, setSessionEndedHandler } from "./authRequest";
import { clearSession, saveSession } from "./sessionTokens";

const user = { user_id: 7, email: "a@b.co", role: "customer", fullName: "Asha" } as const;
const reply = (status: number, data: unknown) =>
  ({ ok: status < 300, status, json: async () => ({ data }) }) as Response;
const authOf = (init?: RequestInit) => (init?.headers as Record<string, string>).Authorization;

describe("authRequest", () => {
  const ended = jest.fn(async () => {});
  let refresh: () => Response;
  let refreshes: number;

  beforeEach(async () => {
    ended.mockClear();
    setSessionEndedHandler(ended);
    refreshes = 0;
    refresh = () => reply(200, { user, access_token: "new", refresh_token: "r2" });
    await saveSession({ user, access_token: "old", refresh_token: "r1" });
    // The "old" access token has expired; only "new" is accepted.
    jest.spyOn(globalThis, "fetch").mockImplementation(async (url, init) => {
      if (String(url).endsWith("/auth/refresh")) {
        refreshes += 1;
        return refresh();
      }
      return authOf(init) === "Bearer new" ? reply(200, "ok") : reply(401, null);
    });
  });

  afterEach(async () => {
    jest.restoreAllMocks();
    await clearSession();
  });

  it("refreshes once for simultaneous requests and saves the new refresh token", async () => {
    await expect(Promise.all([authRequest("/a"), authRequest("/b")])).resolves.toEqual([
      "ok",
      "ok",
    ]);
    expect(refreshes).toBe(1);
    await expect(SecureStore.getItemAsync("travelninja.refreshToken")).resolves.toBe("r2");
  });

  it("doesn't refresh again for a 401 that arrives after another request refreshed", async () => {
    let releaseSlow = () => {};
    const answer = jest.mocked(fetch).getMockImplementation()!;
    jest.mocked(fetch).mockImplementationOnce(async () => {
      await new Promise<void>((resolve) => (releaseSlow = resolve));
      return reply(401, null);
    });
    const slow = authRequest("/slow");
    jest.mocked(fetch).mockImplementation(answer);
    await authRequest("/fast");
    releaseSlow();

    await expect(slow).resolves.toBe("ok");
    expect(refreshes).toBe(1);
  });

  it.each([401, 422])("ends the session when the refresh answers %i", async (status) => {
    refresh = () => reply(status, null);
    await expect(authRequest("/a")).rejects.toMatchObject({ status });
    expect(ended).toHaveBeenCalledTimes(1);
  });

  it("keeps the session when the refresh fails for another reason", async () => {
    refresh = () => reply(503, null);
    await expect(authRequest("/a")).rejects.toMatchObject({ status: 503 });
    expect(ended).not.toHaveBeenCalled();
  });
});
