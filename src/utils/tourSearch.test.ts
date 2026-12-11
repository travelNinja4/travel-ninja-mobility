import { mockTours } from "@/constants/mockTours";

import { buildTourSearchIndex, highlightMatches, searchTours, tokenize } from "./tourSearch";

const index = buildTourSearchIndex(mockTours);
const ids = (query: string) => searchTours(index, query).tours.map((tour) => tour.id);

describe("tokenize", () => {
  it("lowercases, strips punctuation and accents", () => {
    expect(tokenize("  Meera D'Souza, Café  ")).toEqual(["meera", "d", "souza", "cafe"]);
  });
});

describe("searchTours", () => {
  /**
   * @test
   * Blank queries return nothing rather than every tour.
   */
  it("returns nothing for a blank query", () => {
    expect(searchTours(index, "   ")).toEqual({ destinations: [], tours: [], totalTours: 0 });
  });

  /**
   * @test
   * The screenshot case: "goa" suggests the destination and the tour.
   */
  it("finds the Goa destination and tour", () => {
    const result = searchTours(index, "goa");
    expect(result.destinations).toEqual([{ name: "North Goa, Goa", tourCount: 1 }]);
    expect(result.tours.map((t) => t.id)).toEqual(["goa-beach-hopper"]);
  });

  /**
   * @test
   * Matches word prefixes, ignores case, and needs every query word to match.
   */
  it("matches word prefixes with AND semantics", () => {
    expect(ids("HOPP")).toEqual(["goa-beach-hopper"]);
    expect(ids("oa")).toEqual([]);
    expect(ids("rajasthan fort")).toEqual(["golden-fort-desert-camp"]);
  });

  /**
   * @test
   * Searches agency, category, guide and itinerary stops too.
   */
  it("searches secondary fields", () => {
    expect(ids("coastline")).toEqual(["goa-beach-hopper"]);
    expect(ids("anjuna")).toEqual(["goa-beach-hopper"]);
    expect(ids("tenzin")).toEqual(["ladakh-road-expedition"]);
  });

  /**
   * @test
   * Title matches rank above tours that only match elsewhere; rating breaks ties.
   */
  it("ranks title matches first", () => {
    // "Heritage" is the Pink City title and the Taj tour's category.
    expect(ids("heritage")).toEqual(["pink-city-heritage-walk", "taj-mahal-sunrise"]);
    // Both Adventure tours match by category only: higher rating first, then reviews.
    expect(ids("adventure")).toEqual(["ladakh-road-expedition", "himalayan-snow-trek"]);
  });

  /**
   * @test
   * Limits cap the lists but totalTours still counts every match.
   */
  it("applies limits", () => {
    const result = searchTours(index, "rajasthan", { tourLimit: 1, destinationLimit: 1 });
    expect(result.tours).toHaveLength(1);
    expect(result.destinations).toHaveLength(1);
    expect(result.totalTours).toBe(2);
  });
});

describe("highlightMatches", () => {
  it("marks the matched prefix of each word", () => {
    expect(highlightMatches("Goa Beach Hopper", "goa")).toEqual([
      { text: "Goa", match: true },
      { text: " Beach Hopper", match: false },
    ]);
    expect(highlightMatches("North Goa, Goa", "go")).toEqual([
      { text: "North ", match: false },
      { text: "Go", match: true },
      { text: "a, ", match: false },
      { text: "Go", match: true },
      { text: "a", match: false },
    ]);
  });

  it("returns the text unmarked when nothing matches", () => {
    expect(highlightMatches("Coorg", "goa")).toEqual([{ text: "Coorg", match: false }]);
    expect(highlightMatches("Coorg", "")).toEqual([{ text: "Coorg", match: false }]);
  });
});
