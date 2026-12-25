/**
 * Combine device bookings with mock bookings into trips with their tours
 *
 * Device bookings come first and win over a mock with the same reference, so
 * a mock booking cancelled on this device shows as cancelled. Bookings for
 * tours that no longer exist are skipped.
 *
 * TODO: replace with the traveler's bookings from the bookings API.
 */

import { mockBookings } from "@/constants/mockBookings";
import { findMockTour } from "@/constants/mockTours";
import type { Booking } from "@/store/trips";
import type { Trip } from "@/utils/tripFilter";

export const mergeTrips = (
  deviceBookings: readonly Booking[],
  otherBookings: readonly Booking[] = mockBookings,
): Trip[] => {
  const seen = new Set<string>();
  const trips: Trip[] = [];
  for (const booking of [...deviceBookings, ...otherBookings]) {
    if (seen.has(booking.reference)) continue;
    const tour = booking.tour ?? findMockTour(booking.tourId);
    if (!tour) continue;
    seen.add(booking.reference);
    trips.push({ booking, tour });
  }
  return trips;
};
