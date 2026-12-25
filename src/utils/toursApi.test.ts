import { authRequest } from "./authRequest";
import { fetchTour, fetchTours, fetchTourSuggestions } from "./toursApi";

jest.mock("./authRequest");
const request = jest.mocked(authRequest);

const item = {
  id: 12,
  title: "Goa Beach Hopper",
  agencyName: null,
  pricePerPerson: 15800,
  rating: 4.6,
  destination: "North Goa, Goa",
  durationDays: 4,
  category: null,
  coverImageUrl: null,
};

describe("toursApi", () => {
  beforeEach(() => request.mockReset());

  it("asks for one page and maps it to card fields", async () => {
    request.mockResolvedValue([item]);
    await expect(fetchTours({ limit: 24, offset: 48 })).resolves.toEqual([
      {
        id: "12",
        title: "Goa Beach Hopper",
        destination: "North Goa, Goa",
        category: null,
        agency: null,
        image: null,
        durationDays: 4,
        price: 15800,
        rating: 4.6,
      },
    ]);
    expect(request).toHaveBeenCalledWith("/app/v1/tours?limit=24&offset=48");
  });

  it("escapes the search text and keeps it within the API limit", async () => {
    request.mockResolvedValue([]);
    await fetchTours({ query: " sun & sea ", limit: 24, offset: 0 });
    expect(request).toHaveBeenLastCalledWith("/app/v1/tours?limit=24&offset=0&q=sun%20%26%20sea");
    await fetchTours({ query: "a".repeat(150), limit: 24, offset: 0 });
    expect(request).toHaveBeenLastCalledWith(
      `/app/v1/tours?limit=24&offset=0&q=${"a".repeat(100)}`,
    );
  });

  it("maps details, with the cover once and days in order", async () => {
    request.mockResolvedValue({
      ...item,
      coverImageUrl: "cover.jpg",
      images: [{ url: "cover.jpg" }, { url: "a.jpg" }],
      guide: "Meera",
      departureDate: "2027-01-15",
      returnDate: "2027-01-18",
      maxSeats: 16,
      seatsLeft: 16,
      cancellation: "Free",
      itinerary: [{ day: 2 }, { day: 1, title: "Arrive" }],
    });
    await expect(fetchTour("12")).resolves.toMatchObject({
      id: "12",
      gallery: ["cover.jpg", "a.jpg"],
      guideName: "Meera",
      capacity: 16,
      cancellationPolicy: "Free",
      description: null,
      inclusions: [],
      itinerary: [
        { day: 1, title: "Arrive", location: null },
        { day: 2, title: null },
      ],
    });
    expect(request).toHaveBeenCalledWith("/app/v1/tours/12");
  });

  it("maps suggestions", async () => {
    const destinations = [{ name: "North Goa, Goa", tourCount: 1 }];
    request.mockResolvedValue({ destinations, tours: [item] });
    await expect(fetchTourSuggestions("goa")).resolves.toEqual({
      destinations,
      tours: [expect.objectContaining({ id: "12", price: 15800 })],
    });
    expect(request).toHaveBeenCalledWith("/app/v1/search?q=goa&limit=5", {
      signal: undefined,
    });
  });
});
