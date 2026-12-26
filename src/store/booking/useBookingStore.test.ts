import { act } from "@testing-library/react-native";

import { useBookingStore } from "./useBookingStore";

const store = () => useBookingStore.getState();

const confirmation = {
  reference: "TN-2027-1049",
  tourId: "coorg",
  seats: 2,
  amount: 25000,
  paymentMethod: "upi" as const,
};

describe("useBookingStore", () => {
  beforeEach(() => {
    act(() => store().reset());
  });

  it("starts a booking for a tour", () => {
    act(() => store().startBooking("coorg"));
    expect(store().tourId).toBe("coorg");
    expect(store().seats).toBe(1);
    expect(store().guests).toEqual([]);
  });

  it("keeps the draft when the same tour is reopened", () => {
    act(() => {
      store().startBooking("coorg");
      store().setSeats(3);
      store().startBooking("coorg");
    });
    expect(store().seats).toBe(3);
  });

  it("starts over for a different tour or after a finished booking", () => {
    act(() => {
      store().startBooking("coorg");
      store().setSeats(3);
      store().startBooking("goa");
    });
    expect(store()).toMatchObject({ tourId: "goa", seats: 1 });

    act(() => {
      store().setSeats(2);
      store().confirmBooking({ ...confirmation, tourId: "goa" });
      store().startBooking("goa");
    });
    expect(store()).toMatchObject({ tourId: "goa", seats: 1, confirmation: null });
  });

  it("grows and trims guests with the seat count, keeping entered names", () => {
    act(() => {
      store().setSeats(3);
      store().updateGuest(0, { name: "Arun" });
      store().updateGuest(1, { name: "Meera", ageGroup: "child" });
    });
    expect(store().guests).toEqual([
      { name: "Arun", ageGroup: "adult" },
      { name: "Meera", ageGroup: "child" },
    ]);

    act(() => store().setSeats(2));
    expect(store().guests).toEqual([{ name: "Arun", ageGroup: "adult" }]);

    act(() => store().setSeats(0));
    expect(store().seats).toBe(1);
    expect(store().guests).toEqual([]);
  });

  it("updates lead details, requests, payment method and confirmation", () => {
    act(() => {
      store().updateLead({ name: "Sneha" });
      store().updateLead({ email: "s@example.com" });
      store().setSpecialRequests("Vegetarian");
      store().setPaymentMethod("card");
      store().confirmBooking(confirmation);
    });
    expect(store().lead).toEqual({ name: "Sneha", email: "s@example.com", phone: "" });
    expect(store().specialRequests).toBe("Vegetarian");
    expect(store().paymentMethod).toBe("card");
    expect(store().confirmation).toEqual(confirmation);
  });
});
