import { formatDate } from "./formatDate";

describe("formatDate", () => {
  it.each([
    ["2027-01-15", "15 Jan 2027"],
    ["2026-11-04", "4 Nov 2026"],
    ["2027-12-31", "31 Dec 2027"],
  ])("formats %p as %p", (iso, expected) => {
    expect(formatDate(iso)).toBe(expected);
  });

  it("returns the input unchanged when it isn't an ISO date", () => {
    expect(formatDate("soon")).toBe("soon");
    expect(formatDate("2027-13-01")).toBe("2027-13-01");
  });
});
