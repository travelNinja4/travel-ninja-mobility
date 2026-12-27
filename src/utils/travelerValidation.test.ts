import { phoneCountry } from "@/constants/phoneCountry";

import { hasTravelerErrors, isValidEmail, validateTravelers } from "./travelerValidation";

const lead = { name: "Sneha Krishnan", email: "sneha.k@example.com", phone: "9811122334" };

describe("travelerValidation", () => {
  it.each([
    ["sneha.k@example.com", true],
    [" sneha@example.in ", true],
    ["sneha@example", false],
    ["sneha example.com", false],
    ["", false],
  ])("isValidEmail(%p) is %p", (email, expected) => {
    expect(isValidEmail(email)).toBe(expected);
  });

  it("passes complete details", () => {
    const errors = validateTravelers(
      lead,
      [{ name: "Arun", ageGroup: "adult", gender: "male" }],
      phoneCountry,
    );
    expect(hasTravelerErrors(errors)).toBe(false);
  });

  it("flags each missing or invalid field", () => {
    const errors = validateTravelers(
      { name: "  ", email: "nope", phone: "12345" },
      [
        { name: "Arun", ageGroup: "adult" },
        { name: "", ageGroup: "child" },
      ],
      phoneCountry,
    );
    expect(errors.lead).toEqual({
      name: "Enter the lead traveler's full name",
      email: "Enter a valid email address",
      phone: "Enter a valid 10-digit mobile number",
    });
    expect(errors.guests).toEqual([
      { gender: "Select guest 2's gender" },
      { name: "Enter guest 3's full name" },
    ]);
    expect(hasTravelerErrors(errors)).toBe(true);
  });

  it("asks for an email when it's empty", () => {
    const errors = validateTravelers({ ...lead, email: "" }, [], phoneCountry);
    expect(errors.lead.email).toBe("Enter an email for the booking confirmation");
  });
});
