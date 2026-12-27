import { mockBookings } from "@/constants/mockBookings";
import { ApiError } from "@/utils/apiClient";
import { fetchBookings } from "@/utils/bookingsApi";

import { useTripsStore } from "./useTripsStore";

jest.mock("@/utils/bookingsApi");
const fetchMock = jest.mocked(fetchBookings);
const store = () => useTripsStore.getState();
const [first, second] = mockBookings;

/** What the list has of a booking: no travelers, payment method or cancellation policy. */
const listed = ({
  lead: _lead,
  guests: _guests,
  specialRequests: _requests,
  paymentMethod: _method,
  ...booking
}: typeof first) => ({ ...booking, tour: { ...booking.tour, cancellationPolicy: null } });

describe("useTripsStore", () => {
  beforeEach(() => {
    store().reset();
    fetchMock.mockReset();
    fetchMock.mockResolvedValue([listed(second), listed(first)]);
  });
  afterEach(() => jest.restoreAllMocks());

  it("fetches the list once, then again when it's old", async () => {
    await Promise.all([store().load(), store().load()]);
    await store().load();
    expect(store()).toMatchObject({ loaded: true, bookings: [listed(second), listed(first)] });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const now = Date.now();
    jest.spyOn(Date, "now").mockReturnValue(now + 2 * 60_000);
    await store().load();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("keeps loaded details when the list is refreshed", async () => {
    store().saveBooking(first);
    fetchMock.mockResolvedValue([{ ...listed(first), status: "completed" }]);
    await store().load();
    expect(store().bookings).toEqual([{ ...first, status: "completed" }]);
  });

  it("keeps the list when a refresh fails, and says why", async () => {
    await store().load();
    fetchMock.mockRejectedValueOnce(new ApiError("Offline", 0));
    await store().reload();
    expect(store()).toMatchObject({ error: "Offline", loaded: true });
    expect(store().bookings).toHaveLength(2);
    await store().reload();
    expect(store().error).toBeNull();
  });

  it("doesn't lose a booking made while the list was loading", async () => {
    let answer = (_bookings: typeof mockBookings) => {};
    fetchMock.mockReturnValueOnce(new Promise((resolve) => (answer = (b) => resolve([...b]))));
    const loading = store().load();
    store().saveBooking(first);
    answer([second]);
    await loading;
    expect(store().bookings).toEqual([first]);

    await store().load();
    expect(store().bookings).toHaveLength(2);
  });

  it("ignores an answer that arrives after logging out", async () => {
    const loading = store().load();
    store().reset();
    await loading;
    expect(store()).toMatchObject({ loaded: false, bookings: [] });
  });

  it("keeps a booking cancelled in this app cancelled", async () => {
    store().saveBooking(first);
    store().cancelBooking(first);
    store().saveBooking(first);
    await store().load();
    const cancelled = store().bookings.find((booking) => booking.id === first.id);
    expect(cancelled).toMatchObject({ status: "cancelled", cancelledAt: expect.any(Number) });
  });
});
