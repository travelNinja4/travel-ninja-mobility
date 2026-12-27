/**
 * Seat count, traveler details, seat hold, payment method and confirmation for the tour being booked
 *
 * Shared by the four booking steps so each screen reads and writes the same
 * draft. In memory only: a cold start or web refresh begins a new booking.
 */

import { create } from "zustand";

import type { BookingState, Guest } from "./types";

const emptyGuest: Guest = { name: "", ageGroup: "adult" };

const initialState = {
  tourId: null,
  seats: 1,
  lead: { name: "", email: "", phone: "" },
  guests: [],
  specialRequests: "",
  paymentMethod: "upi",
  hold: null,
  confirmation: null,
} satisfies Partial<BookingState>;

export const useBookingStore = create<BookingState>((set, get) => ({
  ...initialState,

  startBooking: (tourId) => {
    const { tourId: current, confirmation } = get();
    // Keep the draft when coming back to the same tour, but never reuse a finished booking.
    if (current === tourId && !confirmation) return;
    set({ ...initialState, tourId });
  },

  setSeats: (seats) =>
    set(({ guests }) => {
      const count = Math.max(1, Math.floor(seats));
      const needed = count - 1;
      const resized =
        needed <= guests.length
          ? guests.slice(0, needed)
          : [...guests, ...Array.from({ length: needed - guests.length }, () => emptyGuest)];
      return { seats: count, guests: resized, hold: null };
    }),

  updateLead: (patch) => set(({ lead }) => ({ lead: { ...lead, ...patch } })),

  updateGuest: (index, patch) =>
    set(({ guests }) => ({
      guests: guests.map((guest, i) => (i === index ? { ...guest, ...patch } : guest)),
    })),

  setSpecialRequests: (specialRequests) => set({ specialRequests }),

  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),

  setHold: (hold) => set({ hold }),

  confirmBooking: (confirmation) => set({ confirmation }),

  reset: () => set(initialState),
}));
