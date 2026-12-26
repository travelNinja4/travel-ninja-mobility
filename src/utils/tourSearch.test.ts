import { highlightMatches } from "./tourSearch";

describe("highlightMatches", () => {
  it("marks the typed text wherever it appears, ignoring case", () => {
    expect(highlightMatches("North Goa, Goa", " goa ")).toEqual([
      { text: "North ", match: false },
      { text: "Goa", match: true },
      { text: ", ", match: false },
      { text: "Goa", match: true },
    ]);
    expect(highlightMatches("Goa Beach Hopper", "each")).toEqual([
      { text: "Goa B", match: false },
      { text: "each", match: true },
      { text: " Hopper", match: false },
    ]);
  });

  it("treats symbols as plain characters", () => {
    expect(highlightMatches("Goa (North)", "(n")).toEqual([
      { text: "Goa ", match: false },
      { text: "(N", match: true },
      { text: "orth)", match: false },
    ]);
  });

  it("returns the text unmarked when nothing matches", () => {
    expect(highlightMatches("Coorg", "goa")).toEqual([{ text: "Coorg", match: false }]);
    expect(highlightMatches("Coorg", "")).toEqual([{ text: "Coorg", match: false }]);
  });
});
