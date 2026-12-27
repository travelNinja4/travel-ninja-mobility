/**
 * Sort bookings into upcoming, past and cancelled trips
 *
 * - Cancelled: the booking was cancelled or never paid, whatever its dates.
 * - Past: marked completed, or the trip has already ended.
 * - Upcoming: everything else, including trips under way today.
 *
 * Dates are compared as ISO strings (YYYY-MM-DD sorts correctly as text), so
 * nothing is parsed into a Date and time zones can't shift a trip by a day.
 */

import type { BookedTour, Booking } from "@/store/trips";

export type TripFilter = "upcoming" | "past" | "cancelled";

/** A booking with the tour it's for, ready to show. */
export interface Trip {
  booking: Booking;
  tour: BookedTour;
}

export const TRIP_FILTERS: readonly TripFilter[] = ["upcoming", "past", "cancelled"];

/** Today's date in the device's time zone, as YYYY-MM-DD. */
export const localIsoDate = (date: Date = new Date()): string => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const tripFilterOf = (booking: Booking, todayIso: string): TripFilter => {
  if (booking.status === "cancelled" || booking.status === "expired") return "cancelled";
  if (booking.status === "completed" || booking.returnDate < todayIso) return "past";
  return "upcoming";
};

/**
 * Splits items into the three filters in one pass. Upcoming trips are soonest
 * first; past and cancelled are most recent first.
 */
export const groupTrips = <T extends { booking: Booking }>(
  items: readonly T[],
  todayIso: string,
): Record<TripFilter, T[]> => {
  const groups: Record<TripFilter, T[]> = { upcoming: [], past: [], cancelled: [] };
  for (const item of items) groups[tripFilterOf(item.booking, todayIso)].push(item);

  const byDeparture = (a: T, b: T) =>
    a.booking.departureDate.localeCompare(b.booking.departureDate);
  groups.upcoming.sort(byDeparture);
  groups.past.sort((a, b) => byDeparture(b, a));
  groups.cancelled.sort((a, b) => byDeparture(b, a));
  return groups;
};
