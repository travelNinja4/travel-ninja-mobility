import { ApiError } from "./apiClient";
import { authRequest } from "./authRequest";
import {
  createBooking,
  fetchBooking,
  fetchBookings,
  needsNewBooking,
  payBooking,
  seatsLeftFromError,
} from "./bookingsApi";

jest.mock("./authRequest");
const request = jest.mocked(authRequest);

const draft = {
  tourId: "94",
  lead: { name: " Asha Rao ", email: "asha@example.com", phone: "9876543210" },
  guests: [
    { name: "Ravi Rao ", ageGroup: "adult" as const, gender: "male" as const },
    // Picked before switching to child, so it must not be sent.
    { name: "Diya Rao", ageGroup: "child" as const, gender: "female" as const },
  ],
  specialRequests: "  ",
};

describe("createBooking", () => {
  beforeEach(() => request.mockReset());

  it("sends the draft in the API's shape and maps the hold", async () => {
    request.mockResolvedValue({
      id: 501,
      reference: "TN-2027-0501",
      seats: 3,
      subtotal: 30000,
      taxesAndFees: 0,
      totalAmount: 30000,
      holdExpiresAt: "2027-01-01T10:15:00Z",
    });
    await expect(createBooking(draft)).resolves.toEqual({
      bookingId: 501,
      reference: "TN-2027-0501",
      seats: 3,
      subtotal: 30000,
      fees: 0,
      total: 30000,
      expiresAt: "2027-01-01T10:15:00Z",
    });

    const [path, options] = request.mock.calls[0];
    expect(path).toBe("/app/v1/bookings");
    expect(options?.method).toBe("POST");
    expect(JSON.parse(JSON.stringify(options?.body))).toEqual({
      tourId: 94,
      seats: 3,
      leadTraveler: {
        fullName: "Asha Rao",
        email: "asha@example.com",
        phoneNumber: "+91-9876543210",
      },
      guests: [
        { fullName: "Ravi Rao", ageGroup: "adult", gender: "male" },
        { fullName: "Diya Rao", ageGroup: "child" },
      ],
    });
  });

  it("keeps the seats left when it rewrites the message", async () => {
    request.mockRejectedValue(
      new ApiError("raw", 409, "NOT_ENOUGH_SEATS", undefined, { seatsLeft: 0 }),
    );
    const error = await createBooking(draft).catch((e: unknown) => e);
    expect(error).toMatchObject({ message: "There aren't enough seats left on this tour." });
    expect(seatsLeftFromError(error)).toBe(0);
  });

  it("reports no seat count for other errors", () => {
    expect(seatsLeftFromError(new ApiError("Gone", 404, "TOUR_NOT_FOUND"))).toBeUndefined();
    expect(seatsLeftFromError(new Error("x"))).toBeUndefined();
  });
});

const item = {
  id: 501,
  reference: "TN-2027-0501",
  status: "confirmed",
  tour: {
    id: 94,
    title: "Goa Beach Hopper",
    departureDate: "2027-02-10",
    returnDate: "2027-02-13",
    coverImageUrl: "cover.jpg",
  },
  agencyName: "Coastline Co.",
  seats: 3,
  adults: 2,
  children: 1,
  totalAmount: 30000,
  paymentStatus: "paid",
};
const response = {
  ...item,
  leadTraveler: {
    fullName: "Asha Rao",
    email: "asha@example.com",
    phoneNumber: "+91-9876543210",
  },
  travelers: [
    { position: 3, fullName: "Diya Rao", ageGroup: "child", gender: null, isLead: false },
    { position: 1, fullName: "Asha Rao", ageGroup: "adult", gender: null, isLead: true },
    { position: 2, fullName: "Ravi Rao", ageGroup: "adult", gender: "male", isLead: false },
  ],
  specialRequests: null,
  payment: { method: "upi" },
};
const listed = {
  id: 501,
  reference: "TN-2027-0501",
  status: "confirmed",
  tourId: "94",
  tour: {
    id: "94",
    title: "Goa Beach Hopper",
    image: "cover.jpg",
    agency: "Coastline Co.",
    cancellationPolicy: null,
  },
  departureDate: "2027-02-10",
  returnDate: "2027-02-13",
  seats: 3,
  adults: 2,
  children: 1,
  amount: 30000,
  paymentStatus: "paid",
};

describe("payBooking", () => {
  beforeEach(() => request.mockReset());

  it("pays with the chosen method and returns what the server recorded", async () => {
    // Already paid by UPI on an earlier try that timed out.
    request.mockResolvedValue(response);
    await expect(payBooking(501, "card")).resolves.toMatchObject({
      ...listed,
      paymentMethod: "upi",
    });
    expect(request).toHaveBeenCalledWith("/app/v1/bookings/501/pay", {
      method: "POST",
      body: { method: "card" },
    });
  });

  it.each([
    [409, "BOOKING_EXPIRED", "Your seats were released, please try again.", true],
    [
      503,
      "PAYMENTS_UNAVAILABLE",
      "Payments aren't available right now. Please try again later.",
      false,
    ],
  ])("explains a %p %s", async (status, code, message, restart) => {
    request.mockRejectedValue(new ApiError("raw", status, code));
    const error = await payBooking(501, "upi").catch((e: unknown) => e);
    expect(error).toMatchObject({ message });
    expect(needsNewBooking(error)).toBe(restart);
  });
});

describe("fetchBooking", () => {
  it("maps a booking, with the lead apart from the guests", async () => {
    request.mockReset().mockResolvedValue(response);
    await expect(fetchBooking("501")).resolves.toEqual({
      ...listed,
      lead: { name: "Asha Rao", email: "asha@example.com", phone: "9876543210" },
      guests: [
        { name: "Ravi Rao", ageGroup: "adult", gender: "male" },
        { name: "Diya Rao", ageGroup: "child", gender: undefined },
      ],
      specialRequests: undefined,
      paymentMethod: "upi",
    });
    expect(request).toHaveBeenCalledWith("/app/v1/bookings/501", { signal: undefined });
  });
});

describe("fetchBookings", () => {
  beforeEach(() => request.mockReset());

  it("leaves out what the list doesn't have, so it can't overwrite loaded details", async () => {
    request.mockResolvedValue([item]);
    const [booking] = await fetchBookings();
    expect(booking).toStrictEqual(listed);
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith("/app/v1/bookings?limit=50&offset=0");
  });

  it("loads every page, counting a booking on two pages once", async () => {
    const page = Array.from({ length: 50 }, (_, id) => ({ ...item, id }));
    request.mockResolvedValueOnce(page).mockResolvedValueOnce([page[49], { ...item, id: 50 }]);
    await expect(fetchBookings()).resolves.toHaveLength(51);
    expect(request).toHaveBeenLastCalledWith("/app/v1/bookings?limit=50&offset=50");
  });
});
