import { mockBookings } from "@/constants/mockBookings";

import { mergeTrips } from "./mergeTrips";

const [first, second] = mockBookings;

describe("mergeTrips", () => {
  it("pairs each booking with its tour, device bookings first", () => {
    const trips = mergeTrips([second], [first]);
    expect(trips.map((t) => t.booking.reference)).toEqual([second.reference, first.reference]);
    expect(trips[0].tour.id).toBe(second.tourId);
  });

  it("prefers the device copy of a booking", () => {
    const cancelled = { ...first, status: "cancelled" as const };
    expect(mergeTrips([cancelled], [first])).toEqual([
      expect.objectContaining({ booking: cancelled }),
    ]);
  });

  it("skips bookings for tours that no longer exist", () => {
    expect(mergeTrips([{ ...first, tourId: "gone" }], [])).toEqual([]);
  });

  it("uses the booking's own copy of the tour", () => {
    const tour = { id: "12", title: "Goa", image: null, agency: null, cancellationPolicy: null };
    expect(mergeTrips([{ ...first, tourId: "12", tour }], [])[0].tour).toBe(tour);
  });

  it("falls back to the mock bookings", () => {
    expect(mergeTrips([])).toHaveLength(mockBookings.length);
  });
});
