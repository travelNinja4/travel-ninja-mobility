import { mockBookings } from "@/constants/mockBookings";

import { useTripsStore } from "./useTripsStore";

const [first, second] = mockBookings;

describe("useTripsStore", () => {
  beforeEach(() => {
    useTripsStore.getState().reset();
  });

  it("adds bookings most recent first", () => {
    useTripsStore.getState().addBooking(first);
    useTripsStore.getState().addBooking(second);
    expect(useTripsStore.getState().bookings).toEqual([second, first]);
  });

  it("replaces a booking with the same reference", () => {
    useTripsStore.getState().addBooking(first);
    useTripsStore.getState().addBooking({ ...first, status: "cancelled" });
    expect(useTripsStore.getState().bookings).toEqual([{ ...first, status: "cancelled" }]);
  });

  it("cancels a booking in place", () => {
    useTripsStore.getState().addBooking(first);
    useTripsStore.getState().addBooking(second);
    useTripsStore.getState().cancelBooking(first);
    const [, cancelled] = useTripsStore.getState().bookings;
    expect(cancelled).toMatchObject({ reference: first.reference, status: "cancelled" });
    expect(cancelled.cancelledAt).toEqual(expect.any(Number));
  });

  it("stores a cancelled copy of a booking it didn't have", () => {
    useTripsStore.getState().cancelBooking(first);
    expect(useTripsStore.getState().bookings).toEqual([
      expect.objectContaining({ reference: first.reference, status: "cancelled" }),
    ]);
  });
});
