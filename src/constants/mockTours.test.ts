import { findMockTour, mockTours } from "./mockTours";

const DAY_MS = 24 * 60 * 60 * 1000;

describe("mockTours", () => {
  /**
   * @test
   * Mock data stays internally consistent, the way the agency form would enforce it.
   */
  it.each(mockTours.map((tour) => [tour.id, tour] as const))("%s is consistent", (_, tour) => {
    const span = (Date.parse(tour.returnDate) - Date.parse(tour.departureDate)) / DAY_MS + 1;
    expect(span).toBe(tour.durationDays);
    expect(tour.itinerary).toHaveLength(tour.durationDays);
    expect(tour.seatsLeft).toBeLessThanOrEqual(tour.capacity);
    expect(tour.gallery.length).toBeGreaterThan(0);
  });

  it("has unique ids", () => {
    expect(new Set(mockTours.map((tour) => tour.id)).size).toBe(mockTours.length);
  });

  it("finds a tour by id", () => {
    expect(findMockTour("goa-beach-hopper")?.title).toBe("Goa Beach Hopper");
    expect(findMockTour("missing")).toBeUndefined();
  });
});
