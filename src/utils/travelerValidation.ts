/**
 * Validate lead traveler and guest details before payment
 *
 */

import type { PhoneCountry } from "@/constants/phoneCountry";
import type { Guest, LeadTraveler } from "@/store/booking";
import { isValidPhoneNumber } from "@/utils/phoneNumber";

export interface TravelerErrors {
  lead: Partial<Record<keyof LeadTraveler, string>>;
  /** Same order as the guests passed in; an empty object means that guest is fine. */
  guests: { name?: string; gender?: string }[];
}

// Deliberately loose: one @, a dot in the domain, no spaces. The agency confirms by email anyway.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (email: string): boolean => EMAIL_PATTERN.test(email.trim());

export const validateTravelers = (
  lead: LeadTraveler,
  guests: readonly Guest[],
  country: PhoneCountry,
): TravelerErrors => {
  const errors: TravelerErrors = { lead: {}, guests: guests.map(() => ({})) };

  if (!lead.name.trim()) errors.lead.name = "Enter the lead traveler's full name";
  if (!lead.email.trim()) errors.lead.email = "Enter an email for the booking confirmation";
  else if (!isValidEmail(lead.email)) errors.lead.email = "Enter a valid email address";
  if (!isValidPhoneNumber(lead.phone, country)) {
    errors.lead.phone = `Enter a valid ${country.nationalLength}-digit mobile number`;
  }

  guests.forEach((guest, i) => {
    if (!guest.name.trim()) errors.guests[i].name = `Enter guest ${i + 2}'s full name`;
    if (guest.ageGroup === "adult" && !guest.gender) {
      errors.guests[i].gender = `Select guest ${i + 2}'s gender`;
    }
  });

  return errors;
};

export const hasTravelerErrors = (errors: TravelerErrors): boolean =>
  Object.keys(errors.lead).length > 0 ||
  errors.guests.some((guest) => Object.keys(guest).length > 0);
