/**
 * Create a human-readable booking reference, e.g. TN-2027-1049
 *
 * Stand-in until the bookings API issues real references. The year is the
 * departure year, so the reference reads naturally next to the trip dates.
 */

/** @param random Injectable for tests; defaults to Math.random. */
export const bookingReference = (departureIso: string, random: () => number = Math.random) => {
  const year = departureIso.slice(0, 4);
  const serial = 1000 + Math.floor(random() * 9000);
  return `TN-${year}-${serial}`;
};
