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
});
