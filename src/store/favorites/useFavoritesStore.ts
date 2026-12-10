/**
 * Tours the traveler has saved, persisted on the device so the list survives restarts and web refreshes
 *
 * Storage is `localStorage` everywhere: the browser's own on web, and
 * expo-sqlite's synchronous drop-in on iOS and Android.
 *
 * Hydration is manual (`skipHydration`): the web build is server-rendered and
 * the server has no saved tours, so reading storage while the module loads
 * would make the first browser render differ from the server HTML. The root
 * layout calls `rehydrateFavorites()` once it has mounted.
 *
 * TODO: sync with the traveler's account once a favourites API exists.
 */

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { getDeviceStorage } from "@/utils/deviceStorage";

import type { FavoritesState } from "./types";

const STORAGE_KEY = "travelninja.favorites";

const initialState = {
  savedAt: {},
} satisfies Partial<FavoritesState>;

const withoutTour = (savedAt: Record<string, number>, tourId: string) => {
  const { [tourId]: _removed, ...rest } = savedAt;
  return rest;
};

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      ...initialState,

      toggleFavorite: (tourId) =>
        set(({ savedAt }) => ({
          savedAt:
            tourId in savedAt ? withoutTour(savedAt, tourId) : { ...savedAt, [tourId]: Date.now() },
        })),

      removeFavorite: (tourId) =>
        set(({ savedAt }) => (tourId in savedAt ? { savedAt: withoutTour(savedAt, tourId) } : {})),

      reset: () => set(initialState),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      // Throws on the web server, where there's no localStorage; zustand then skips persisting.
      storage: createJSONStorage(getDeviceStorage),
      partialize: ({ savedAt }) => ({ savedAt }),
      skipHydration: true,
    },
  ),
);

/** Loads saved tours from storage. Call once, after the first render. */
export const rehydrateFavorites = () => useFavoritesStore.persist.rehydrate();

/**
 * Whether one tour is saved. Subscribes to just this boolean, so saving one
 * tour doesn't re-render every other card on screen.
 */
export const useIsFavorite = (tourId: string) =>
  useFavoritesStore(({ savedAt }) => tourId in savedAt);
