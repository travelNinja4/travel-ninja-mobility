/**
 * The customer's bookings, shared by My trips, trip details and the booking confirmation
 *
 * In memory only: these are personal details, and the API has the current ones.
 * The session store resets it whenever the session ends.
 */

import { create } from "zustand";

import { fetchBookings } from "@/utils/bookingsApi";
import { getDeviceStorage } from "@/utils/deviceStorage";
import { errorMessage } from "@/utils/errorMessage";

import type { Booking, TripsState } from "./types";

/** Going back and forth between the list and a trip shouldn't fetch the list each time. */
const FRESH_MS = 60_000;

const initialState = {
  bookings: [],
  loaded: false,
  error: null,
} satisfies Partial<TripsState>;

let inFlight: Promise<void> | null = null;
let loadedAt = 0;

/** Keeps what the newer copy doesn't have, such as the travelers when it comes from the list. */
const merge = (saved: Booking | undefined, update: Booking): Booking => {
  if (!saved) return update;
  // TODO: drop once cancelling goes through the API, which until then still says "confirmed".
  if (saved.cancelledAt && update.status !== "cancelled") return saved;
  const cancellationPolicy = update.tour.cancellationPolicy ?? saved.tour.cancellationPolicy;
  return { ...saved, ...update, tour: { ...update.tour, cancellationPolicy } };
};

export const useTripsStore = create<TripsState>((set, get) => ({
  ...initialState,

  load: async () => {
    if (get().loaded && Date.now() - loadedAt < FRESH_MS) return;
    await get().reload();
  },

  reload: () => {
    if (inFlight) return inFlight;
    set({ error: null });

    // Ignored after a reset, or once a new booking has made the answer out of date.
    const request: Promise<void> = fetchBookings().then(
      (latest) => {
        if (inFlight !== request) return;
        inFlight = null;
        loadedAt = Date.now();
        set(({ bookings }) => {
          const saved = new Map(bookings.map((booking) => [booking.id, booking]));
          return {
            bookings: latest.map((booking) => merge(saved.get(booking.id), booking)),
            loaded: true,
          };
        });
      },
      (error: unknown) => {
        if (inFlight !== request) return;
        inFlight = null;
        set({ error: errorMessage(error) });
      },
    );
    inFlight = request;
    return request;
  },

  saveBooking: (booking) => {
    const { bookings } = get();
    if (bookings.some((saved) => saved.id === booking.id)) {
      set({
        bookings: bookings.map((saved) =>
          saved.id === booking.id ? merge(saved, booking) : saved,
        ),
      });
      return;
    }
    inFlight = null;
    loadedAt = 0;
    set({ bookings: [booking, ...bookings] });
  },

  // TODO: send the cancellation request to the bookings API.
  cancelBooking: ({ id }) =>
    set(({ bookings }) => ({
      bookings: bookings.map((booking) =>
        booking.id === id
          ? { ...booking, status: "cancelled" as const, cancelledAt: Date.now() }
          : booking,
      ),
    })),

  reset: () => {
    inFlight = null;
    loadedAt = 0;
    set(initialState);
  },
}));

/** Earlier versions kept trips, with travelers' details, on the device. Call after the first render. */
export const removeSavedTrips = () => getDeviceStorage().removeItem("travelninja.trips");
