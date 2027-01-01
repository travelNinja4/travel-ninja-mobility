import { handleSessionRequest } from "./webSession";

const post = (action: string, { cookie = "", headers = {}, body = "{}" } = {}) =>
  handleSessionRequest(
    new Request(`http://localhost/api/auth/${action}`, {
      method: "POST",
      headers: { "X-Client-Platform": "web", Cookie: cookie, ...headers },
      body,
    }),
    action,
  );
const apiReply = (status: number, data: unknown) =>
  new Response(JSON.stringify({ data }), { status });
const session = (n: number) => ({
  user: { user_id: 7 },
  access_token: `a${n}`,
  refresh_token: `r${n}`,
});
const cookieOf = (response: Response) => response.headers.get("Set-Cookie");

describe("handleSessionRequest", () => {
  let api: jest.SpyInstance;
  beforeEach(() => {
    api = jest.spyOn(globalThis, "fetch");
  });
  afterEach(() => jest.restoreAllMocks());

  it("puts the refresh token in an HttpOnly cookie and keeps it from the page", async () => {
    api.mockResolvedValue(apiReply(200, session(1)));
    const response = await post("verify-otp", { body: '{"otp":"000000"}' });
    expect(cookieOf(response)).toMatch(/^tn_refresh=r1; .*HttpOnly; SameSite=Strict/);
    const text = await response.text();
    expect(text).toContain("a1");
    expect(text).not.toContain("r1");
    expect(api.mock.calls[0][1].body).toBe('{"otp":"000000"}');
  });

  it("keeps a Google login's refresh token in the cookie too", async () => {
    api.mockResolvedValue(apiReply(200, session(1)));
    const response = await post("google", { body: '{"idToken":"t"}' });
    expect(api.mock.calls[0][0]).toMatch(/\/app\/v1\/auth\/google$/);
    expect(cookieOf(response)).toContain("tn_refresh=r1");
    expect(await response.text()).not.toContain("r1");
  });

  it("sets no cookie for a new number that still has to sign up", async () => {
    api.mockResolvedValue(apiReply(200, { user: null, refresh_token: null, signupToken: "s1" }));
    const response = await post("verify-otp");
    expect(cookieOf(response)).toBeNull();
    await expect(response.json()).resolves.toMatchObject({ data: { signupToken: "s1" } });
  });

  it("answers a repeated refresh token without using it twice", async () => {
    api.mockImplementation(async () => apiReply(200, session(3)));
    const responses = await Promise.all([
      post("refresh", { cookie: "tn_refresh=r2" }),
      post("refresh", { cookie: "other=1; tn_refresh=r2" }),
    ]);
    expect(responses.map(cookieOf)).toEqual([
      expect.stringContaining("tn_refresh=r3"),
      expect.stringContaining("tn_refresh=r3"),
    ]);
    expect(api).toHaveBeenCalledTimes(1);
    expect(api.mock.calls[0][1].body).toBe('{"refresh_token":"r2"}');
  });

  it("remembers used tokens when the dev server reloads the module", async () => {
    api.mockImplementation(async () => apiReply(200, session(6)));
    await post("refresh", { cookie: "tn_refresh=r5" });
    let reloaded = handleSessionRequest;
    jest.isolateModules(() => {
      reloaded =
        jest.requireActual<typeof import("./webSession")>("./webSession").handleSessionRequest;
    });
    expect(reloaded).not.toBe(handleSessionRequest);
    const response = await reloaded(
      new Request("http://localhost/api/auth/refresh", {
        method: "POST",
        headers: { "X-Client-Platform": "web", Cookie: "tn_refresh=r5" },
      }),
      "refresh",
    );
    expect(cookieOf(response)).toContain("tn_refresh=r6");
    expect(api).toHaveBeenCalledTimes(1);
  });

  it("removes the cookie when the login has ended, but not when the API is down", async () => {
    api.mockResolvedValueOnce(apiReply(401, null));
    const ended = await post("refresh", { cookie: "tn_refresh=old" });
    expect(ended.status).toBe(401);
    expect(cookieOf(ended)).toContain("Max-Age=0");

    api.mockRejectedValueOnce(new TypeError("fetch failed"));
    const down = await post("refresh", { cookie: "tn_refresh=r9" });
    expect(down.status).toBe(502);
    expect(cookieOf(down)).toBeNull();

    // The failure isn't remembered, so the next try works.
    api.mockResolvedValueOnce(apiReply(200, session(10)));
    expect((await post("refresh", { cookie: "tn_refresh=r9" })).status).toBe(200);
  });

  it("logs out of the browser even when the API can't be reached", async () => {
    api.mockRejectedValue(new TypeError("fetch failed"));
    const response = await post("logout", { cookie: "tn_refresh=r1" });
    expect(response.status).toBe(200);
    expect(cookieOf(response)).toContain("Max-Age=0");
  });

  it("refuses other sites, unknown actions and requests without a cookie", async () => {
    expect((await post("logout", { headers: { "X-Client-Platform": "" } })).status).toBe(403);
    expect((await post("change-email")).status).toBe(404);
    expect((await post("refresh")).status).toBe(401);
    expect(api).not.toHaveBeenCalled();
  });
});
