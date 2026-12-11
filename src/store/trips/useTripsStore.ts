/**
 * Bookings the traveler has made, persisted on the device
 *
 * Filled by the payment step so a confirmed booking shows up under My trips
 * straight away and survives restarts and web refreshes. Persisted the same
 * way as favourites (see useFavoritesStore): `localStorage` everywhere, with
 * manual hydration after the first render so server-rendered web pages match.
 *
 * TODO: replace with the traveler's bookings from the bookings API.
 */

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { getDeviceStorage } from "@/utils/deviceStorage";

import type { TripsState } from "./types";

const STORAGE_KEY = "travelninja.trips";

const initialState = {
  bookings: [],
} satisfies Partial<TripsState>;

export const useTripsStore = create<TripsState>()(
  persist(
    (set) => ({
      ...initialState,

      addBooking: (booking) =>
        set(({ bookings }) => ({
          bookings: [booking, ...bookings.filter((b) => b.reference !== booking.reference)],
        })),

      // TODO: send the cancellation request to the bookings API.
      cancelBooking: (booking) =>
        set(({ bookings }) => {
          const cancelled = { ...booking, status: "cancelled" as const, cancelledAt: Date.now() };
          const index = bookings.findIndex((b) => b.reference === booking.reference);
          if (index === -1) return { bookings: [cancelled, ...bookings] };
          return { bookings: bookings.map((b, i) => (i === index ? cancelled : b)) };
        }),

      reset: () => set(initialState),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(getDeviceStorage),
      partialize: ({ bookings }) => ({ bookings }),
      skipHydration: true,
    },
  ),
);

/** Loads bookings from storage. Call once, after the first render. */
export const rehydrateTrips = () => useTripsStore.persist.rehydrate();
