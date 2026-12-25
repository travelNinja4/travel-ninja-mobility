/**
 * Validate the sign-up form against the limits of the register endpoint
 *
 */

import type { Gender, SignupDetails } from "@/utils/authApi";
import { isValidEmail } from "@/utils/travelerValidation";

export const signupLimits = { nameMin: 2, nameMax: 100, emailMax: 255, cityMax: 50 } as const;

/** What the form holds: like the request, but gender is null until picked. */
export interface SignupForm extends Omit<SignupDetails, "gender"> {
  gender: Gender | null;
}

export type SignupErrors = Partial<Record<keyof SignupForm, string>>;

/** Returns the details ready to send, or the errors to show. */
export const validateSignup = (
  form: SignupForm,
): { details: SignupDetails } | { errors: SignupErrors } => {
  const fullName = form.fullName.trim();
  const email = form.email.trim();
  const city = form.city.trim();
  const { gender } = form;
  const errors: SignupErrors = {};

  if (!fullName) errors.fullName = "Enter your full name";
  else if (fullName.length < signupLimits.nameMin) {
    errors.fullName = `Use at least ${signupLimits.nameMin} characters`;
  }
  if (!email) errors.email = "Enter your email";
  else if (!isValidEmail(email)) errors.email = "Enter a valid email address";
  if (!gender) errors.gender = "Select your gender";
  if (!city) errors.city = "Enter your city";

  if (!gender || Object.keys(errors).length > 0) return { errors };
  return { details: { fullName, email, gender, city } };
};
