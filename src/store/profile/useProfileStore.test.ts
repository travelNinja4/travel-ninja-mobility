import { useProfileStore } from "./useProfileStore";

const profile = {
  id: 7,
  fullName: "Asha Rao",
  email: "asha@example.com",
  phoneNumber: "+91-9876543210",
  city: "Mangaluru",
  gender: "female",
  createdAt: "2026-12-25T17:44:49.180Z",
};
const store = () => useProfileStore.getState();
const reply = (status: number, data: unknown) =>
  ({ ok: status < 300, status, json: async () => ({ data }) }) as Response;

describe("useProfileStore", () => {
  beforeEach(() => store().reset());
  afterEach(() => jest.restoreAllMocks());

  it("requests the profile once for every screen that loads it", async () => {
    const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue(reply(200, profile));
    await Promise.all([store().load(), store().load()]);
    await store().load();
    expect(store()).toMatchObject({ profile, loading: false, error: null });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("keeps the loaded profile when a reload fails", async () => {
    jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(reply(200, profile))
      .mockRejectedValueOnce(new TypeError("Network request failed"));
    await store().load();
    await store().reload();
    expect(store()).toMatchObject({ profile, loading: false });
    expect(store().error).toMatch(/Couldn't reach the server/);
  });

  it("drops an answer that arrives after a reset", async () => {
    jest.spyOn(globalThis, "fetch").mockResolvedValue(reply(200, profile));
    const loading = store().load();
    store().reset();
    await loading;
    expect(store()).toMatchObject({ profile: null, loading: false });
  });
});
