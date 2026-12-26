import { mockTours } from "@/constants/mockTours";
import { ApiError } from "@/utils/apiClient";
import { fetchTour } from "@/utils/toursApi";

import { useToursStore } from "./useToursStore";

jest.mock("@/utils/toursApi");
const fetchTourMock = jest.mocked(fetchTour);
const store = () => useToursStore.getState();
const tour = { ...mockTours[0], id: "12" };

describe("useToursStore", () => {
  beforeEach(() => {
    store().reset();
    fetchTourMock.mockReset();
    fetchTourMock.mockResolvedValue(tour);
  });
  afterEach(() => jest.restoreAllMocks());

  it("fetches a tour once for the tap, the detail screen and booking", async () => {
    store().preload(tour);
    expect(store().previews["12"]).toBe(tour);
    await store().load("12");
    await store().load("12");
    expect(store().tours["12"]).toBe(tour);
    expect(fetchTourMock).toHaveBeenCalledTimes(1);
  });

  it("refreshes an old copy, keeping it when that fails", async () => {
    await store().load("12");
    const now = Date.now();
    jest.spyOn(Date, "now").mockReturnValue(now + 6 * 60_000);
    fetchTourMock.mockRejectedValueOnce(new ApiError("Offline", 0));
    await store().load("12");
    expect(fetchTourMock).toHaveBeenCalledTimes(2);
    expect(store().tours["12"]).toBe(tour);
  });

  it("forgets a tour that can no longer be booked", async () => {
    await store().load("12");
    const now = Date.now();
    jest.spyOn(Date, "now").mockReturnValue(now + 6 * 60_000);
    fetchTourMock.mockRejectedValueOnce(new ApiError("Tour not found", 404));
    await store().load("12");
    expect(store().tours).toEqual({});
    expect(store().errors["12"]).toMatchObject({ notFound: true });
  });

  it("clears the error on a retry that works", async () => {
    fetchTourMock.mockRejectedValueOnce(new ApiError("Offline", 0));
    await store().load("12");
    expect(store().errors["12"]).toEqual({ message: "Offline", notFound: false });
    await store().load("12");
    expect(store().errors).toEqual({});
    expect(store().tours["12"]).toBe(tour);
  });
});
