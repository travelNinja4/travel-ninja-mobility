import { phoneCountry } from "@/constants/phoneCountry";

import {
  formatPhoneNumber,
  fromApiPhoneNumber,
  isValidPhoneNumber,
  sanitizePhoneNumber,
  toApiPhoneNumber,
  toE164,
} from "./phoneNumber";

describe("phoneNumber", () => {
  /**
   * @test
   * Strips spaces, dashes and other non-digits.
   */
  it("keeps only digits", () => {
    expect(sanitizePhoneNumber("98765-432 10", phoneCountry)).toBe("9876543210");
  });

  /**
   * @test
   * Pasted numbers with the dial code or trunk 0 are reduced to the national number.
   */
  it("drops a pasted dial code or trunk 0", () => {
    expect(sanitizePhoneNumber("+91 98765 43210", phoneCountry)).toBe("9876543210");
    expect(sanitizePhoneNumber("098765 43210", phoneCountry)).toBe("9876543210");
  });

  /**
   * @test
   * API numbers lose the dial code; another country's number can't be used here.
   */
  it("reads national digits from an API number", () => {
    expect(fromApiPhoneNumber("+91-9876543210", phoneCountry)).toBe("9876543210");
    expect(fromApiPhoneNumber("+30-6912345678", phoneCountry)).toBe("");
  });

  /**
   * @test
   * Never returns more digits than a national number has.
   */
  it("caps at the national length", () => {
    expect(sanitizePhoneNumber("98765432109999", phoneCountry)).toBe("9876543210");
  });

  /**
   * @test
   * Only full-length numbers with a valid leading digit pass.
   */
  it("validates against the country pattern", () => {
    expect(isValidPhoneNumber("9876543210", phoneCountry)).toBe(true);
    expect(isValidPhoneNumber("1876543210", phoneCountry)).toBe(false);
    expect(isValidPhoneNumber("98765", phoneCountry)).toBe(false);
  });

  it("formats as E.164", () => {
    expect(toE164("9876543210", phoneCountry)).toBe("+919876543210");
  });

  /**
   * @test
   * The API wants the dial code and number joined by a dash.
   */
  it("formats for the API", () => {
    expect(toApiPhoneNumber("9876543210", phoneCountry)).toBe("+91-9876543210");
  });

  /**
   * @test
   * Display form groups the national number into two halves.
   */
  it("formats for display", () => {
    expect(formatPhoneNumber("9876543210", phoneCountry)).toBe("+91 98765 43210");
  });
});
