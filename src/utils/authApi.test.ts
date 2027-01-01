import { env } from "@/constants/env";

import { ApiError } from "./apiClient";
import { loginWithGoogle, registerCustomer, sendLoginOtp, verifyLoginOtp } from "./authApi";

const respond = (status: number, body: unknown) =>
  jest.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response);

afterEach(() => jest.restoreAllMocks());

describe("sendLoginOtp", () => {
  /**
   * @test
   * POSTs the number as JSON to the send-otp endpoint.
   */
  it("posts the phone number", async () => {
    const fetchMock = respond(200, { success: true, message: "OTP sent", data: null });
    await expect(sendLoginOtp("+91-9876543210")).resolves.toBeUndefined();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${env.apiUrl}/app/v1/auth/send-otp`);
    expect(init).toMatchObject({ method: "POST", body: '{"phoneNumber":"+91-9876543210"}' });
  });

  /**
   * @test
   * Known API error codes become login-screen copy, keeping status and code.
   */
  it("maps a known error code to friendly copy", async () => {
    respond(503, {
      detail: { success: false, message: "SMS provider error", error_code: "OTP_SEND_FAILED" },
    });
    const error = await sendLoginOtp("+91-9876543210").catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 503,
      code: "OTP_SEND_FAILED",
      message: "We couldn't send the code right now. Please try again in a moment.",
    });
  });

  /**
   * @test
   * The resend cooldown keeps the wait the API asks for.
   */
  it("keeps the wait of a resend cooldown", async () => {
    respond(429, {
      detail: { message: "x", error_code: "OTP_RESEND_COOLDOWN", details: { retryAfter: 42 } },
    });
    await expect(sendLoginOtp("+91-9876543210")).rejects.toMatchObject({
      code: "OTP_RESEND_COOLDOWN",
      retryAfter: 42,
    });
  });

  /**
   * @test
   * An unknown code keeps the server's message.
   */
  it("falls back to the server message for unknown codes", async () => {
    respond(429, { detail: { success: false, message: "Slow down", error_code: "RATE_LIMITED" } });
    await expect(sendLoginOtp("+91-9876543210")).rejects.toMatchObject({
      status: 429,
      code: "RATE_LIMITED",
      message: "Slow down",
    });
  });

  /**
   * @test
   * A 422 validation error reads as an invalid number, not raw validator text.
   */
  it("treats a validation error as an invalid number", async () => {
    respond(422, { detail: [{ loc: ["body", "phoneNumber"], msg: "String should match" }] });
    await expect(sendLoginOtp("+91-98")).rejects.toThrow(
      "That doesn't look like a valid mobile number.",
    );
  });

  /**
   * @test
   * No network rejects with status 0 and a connection message.
   */
  it("reports a network failure", async () => {
    jest.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Network request failed"));
    await expect(sendLoginOtp("+91-9876543210")).rejects.toMatchObject({
      status: 0,
      message: "Couldn't reach the server. Check your connection and try again.",
    });
  });
});

describe("verifyLoginOtp", () => {
  const user = { user_id: 7, email: "asha@example.com", role: "customer", fullName: "Asha Rao" };

  /**
   * @test
   * `isNewUser: false` is a login: it resolves to the session.
   */
  it("returns the session for an existing customer", async () => {
    const fetchMock = respond(200, {
      data: { isNewUser: false, access_token: "a1", refresh_token: "r1", user, signupToken: null },
    });
    await expect(verifyLoginOtp("+91-9876543210", "000000")).resolves.toEqual({
      session: { user, access_token: "a1", refresh_token: "r1" },
    });
    expect(fetchMock.mock.calls[0][1]?.body).toBe(
      '{"phoneNumber":"+91-9876543210","otp":"000000"}',
    );
  });

  /**
   * @test
   * `isNewUser: true` has no account yet: it resolves to a pending sign-up.
   */
  it("returns a pending sign-up for a new number", async () => {
    respond(200, {
      data: { isNewUser: true, user: null, signupToken: "s1", phoneNumber: "+91-9876543210" },
    });
    await expect(verifyLoginOtp("+91-9876543210", "000000")).resolves.toEqual({
      signup: { token: "s1", phoneNumber: "+91-9876543210" },
    });
  });

  /**
   * @test
   * A wrong code reads as such.
   */
  it("explains a wrong code", async () => {
    respond(401, { detail: { message: "Invalid", error_code: "INVALID_OTP" } });
    await expect(verifyLoginOtp("+91-9876543210", "111111")).rejects.toMatchObject({
      code: "INVALID_OTP",
      message: "That code is wrong or has expired. Check it or request a new one.",
    });
  });
});

describe("loginWithGoogle", () => {
  const user = { user_id: 7, email: "asha@example.com", role: "customer", fullName: "Asha Rao" };

  it("returns the session for a linked Google account", async () => {
    const fetchMock = respond(200, {
      data: { isNewUser: false, access_token: "a1", refresh_token: "r1", user },
    });
    await expect(loginWithGoogle("id-token")).resolves.toEqual({
      session: { user, access_token: "a1", refresh_token: "r1" },
    });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${env.apiUrl}/app/v1/auth/google`);
    expect(init?.body).toBe('{"idToken":"id-token"}');
  });

  it("returns what a new Google account needs to sign up, and sends its token with the code", async () => {
    const fetchMock = respond(200, {
      data: {
        isNewUser: true,
        googleSignupToken: "g1",
        email: "asha@gmail.com",
        fullName: "Asha Rao",
      },
    });
    await expect(loginWithGoogle("id-token")).resolves.toEqual({
      googleSignup: { token: "g1", email: "asha@gmail.com", fullName: "Asha Rao" },
    });

    await verifyLoginOtp("+91-9876543210", "000000", "g1");
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toMatchObject({
      googleSignupToken: "g1",
    });
  });

  it("points to the mobile number while the API has no Google endpoint", async () => {
    respond(404, { detail: "Not Found" });
    await expect(loginWithGoogle("id-token")).rejects.toThrow("Please use your mobile number.");
  });

  it("explains a rejected Google token", async () => {
    respond(401, { detail: { message: "x", error_code: "INVALID_GOOGLE_TOKEN" } });
    await expect(loginWithGoogle("bad")).rejects.toThrow(
      "Google sign-in didn't work. Please try again.",
    );
  });
});

describe("registerCustomer", () => {
  const details = {
    fullName: "Asha Rao",
    email: "asha@example.com",
    gender: "female",
    city: "Mangaluru",
  } as const;

  /**
   * @test
   * Sends the sign-up token together with the form.
   */
  it("posts the token and details", async () => {
    const fetchMock = respond(201, { data: { user: {}, access_token: "a", refresh_token: "r" } });
    await registerCustomer("s1", details);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${env.apiUrl}/app/v1/auth/register`);
    expect(JSON.parse(String(init?.body))).toEqual({ signupToken: "s1", ...details });
  });

  /**
   * @test
   * The code survives, so the form can put the message on the email field.
   */
  it("keeps the code of a duplicate email", async () => {
    respond(409, { detail: { message: "x", error_code: "EMAIL_EXISTS" } });
    await expect(registerCustomer("s1", details)).rejects.toMatchObject({
      code: "EMAIL_EXISTS",
      message: "Another account already uses this email.",
    });
  });
});
