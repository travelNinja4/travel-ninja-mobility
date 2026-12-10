import { act } from "@testing-library/react-native";

import { rehydrateFavorites, useFavoritesStore } from "./useFavoritesStore";

const store = () => useFavoritesStore.getState();
const STORAGE_KEY = "travelninja.favorites";

describe("useFavoritesStore", () => {
  beforeEach(() => {
    act(() => store().reset());
    localStorage.clear();
  });

  it("toggles a tour in and out of saved", () => {
    act(() => store().toggleFavorite("coorg"));
    expect(store().savedAt).toHaveProperty("coorg");

    act(() => store().toggleFavorite("coorg"));
    expect(store().savedAt).toEqual({});
  });

  it("records when each tour was saved", () => {
    const now = jest.spyOn(Date, "now");
    now.mockReturnValueOnce(1000).mockReturnValueOnce(2000);
    act(() => {
      store().toggleFavorite("coorg");
      store().toggleFavorite("goa");
    });
    expect(store().savedAt).toEqual({ coorg: 1000, goa: 2000 });
    now.mockRestore();
  });

  it("removes a saved tour and ignores unknown ids", () => {
    act(() => store().toggleFavorite("coorg"));
    const before = store().savedAt;

    act(() => store().removeFavorite("unknown"));
    expect(store().savedAt).toBe(before);

    act(() => store().removeFavorite("coorg"));
    expect(store().savedAt).toEqual({});
  });

  it("persists to storage and restores on rehydrate", async () => {
    act(() => store().toggleFavorite("coorg"));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")).toMatchObject({
      state: { savedAt: { coorg: expect.any(Number) } },
    });

    // Simulate a fresh launch: memory cleared, storage kept.
    const persisted = localStorage.getItem(STORAGE_KEY)!;
    act(() => useFavoritesStore.setState({ savedAt: {} }));
    localStorage.setItem(STORAGE_KEY, persisted);

    await act(() => rehydrateFavorites());
    expect(store().savedAt).toHaveProperty("coorg");
  });
});
