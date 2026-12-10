import { formatDateRange } from "./formatDateRange";

describe("formatDateRange", () => {
  it.each([
    ["2027-01-15", "2027-01-17", "15–17 Jan 2027"],
    ["2027-01-29", "2027-02-02", "29 Jan – 2 Feb 2027"],
    ["2026-12-30", "2027-01-02", "30 Dec 2026 – 2 Jan 2027"],
    ["2027-01-10", "2027-01-10", "10 Jan 2027"],
  ])("formats %p to %p as %p", (start, end, expected) => {
    expect(formatDateRange(start, end)).toBe(expected);
  });

  it("falls back to both dates in full when a date isn't ISO", () => {
    expect(formatDateRange("soon", "2027-01-10")).toBe("soon – 10 Jan 2027");
  });
});
