import { type SignupForm, validateSignup } from "./signupValidation";

const valid: SignupForm = {
  fullName: "Asha Rao",
  email: "asha@example.com",
  gender: "female",
  city: "Mangaluru",
};

describe("validateSignup", () => {
  it("returns trimmed details for a valid form", () => {
    expect(validateSignup({ ...valid, fullName: " Asha Rao ", city: " Mangaluru " })).toEqual({
      details: valid,
    });
  });

  it.each([
    ["fullName", { fullName: "A" }, "Use at least 2 characters"],
    ["fullName", { fullName: "   " }, "Enter your full name"],
    ["email", { email: "asha@" }, "Enter a valid email address"],
    ["gender", { gender: null }, "Select your gender"],
    ["city", { city: " " }, "Enter your city"],
  ] as const)("flags an invalid %s", (field, patch, message) => {
    expect(validateSignup({ ...valid, ...patch })).toEqual({ errors: { [field]: message } });
  });
});
