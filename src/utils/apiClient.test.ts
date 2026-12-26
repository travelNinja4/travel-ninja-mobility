import { apiRequest } from "./apiClient";

describe("apiRequest", () => {
  afterEach(() => jest.restoreAllMocks());

  it("stops the network request when the caller cancels", async () => {
    let sent: AbortSignal | null | undefined;
    jest.spyOn(globalThis, "fetch").mockImplementation((_, init) => {
      sent = init?.signal;
      return new Promise((_resolve, reject) =>
        sent?.addEventListener("abort", () => reject(new Error("aborted"))),
      );
    });
    const controller = new AbortController();
    const request = apiRequest("/slow", { signal: controller.signal });
    controller.abort();
    await expect(request).rejects.toMatchObject({ status: 0, message: "Request cancelled." });
    expect(sent?.aborted).toBe(true);
  });
});
