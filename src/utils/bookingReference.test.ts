import { bookingReference } from "./bookingReference";

describe("bookingReference", () => {
  it("uses the departure year and a four-digit serial", () => {
    expect(bookingReference("2027-01-15", () => 0.005)).toBe("TN-2027-1045");
  });

  it.each([0, 0.999999])("stays four digits for random() = %p", (value) => {
    expect(bookingReference("2026-11-14", () => value)).toMatch(/^TN-2026-\d{4}$/);
  });
});
