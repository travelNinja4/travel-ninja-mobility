import { formatInr } from "./formatInr";

describe("formatInr", () => {
  it.each([
    [0, "₹0"],
    [999, "₹999"],
    [12500, "₹12,500"],
    [125000, "₹1,25,000"],
    [12345678, "₹1,23,45,678"],
    [8999.6, "₹9,000"],
    [-1500, "-₹1,500"],
  ])("formats %p as %p", (amount, expected) => {
    expect(formatInr(amount)).toBe(expected);
  });
});
