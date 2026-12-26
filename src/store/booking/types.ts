export type AgeGroup = "adult" | "child";

export type PaymentMethod = "upi" | "card" | "netbanking";

export interface LeadTraveler {
  name: string;
  email: string;
  /** National digits only, without the dial code. */
  phone: string;
}

export interface Guest {
  name: string;
  ageGroup: AgeGroup;
}

export interface BookingConfirmation {
  reference: string;
  tourId: string;
  seats: number;
  /** Rupees charged. */
  amount: number;
  paymentMethod: PaymentMethod;
}

export interface BookingState {
  /** Tour being booked; null until the seat picker opens. */
  tourId: string | null;
  seats: number;
  lead: LeadTraveler;
  /** One entry per seat after the lead traveler's, so always `seats - 1` long. */
  guests: Guest[];
  specialRequests: string;
  paymentMethod: PaymentMethod;
  /** Set once payment succeeds; drives the confirmation screen. */
  confirmation: BookingConfirmation | null;

  /** Starts a fresh booking unless one for this tour is already in progress. */
  startBooking: (tourId: string) => void;
  /** Also grows or trims the guest list, keeping names already entered. */
  setSeats: (seats: number) => void;
  updateLead: (patch: Partial<LeadTraveler>) => void;
  updateGuest: (index: number, patch: Partial<Guest>) => void;
  setSpecialRequests: (text: string) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  confirmBooking: (confirmation: BookingConfirmation) => void;

  /** Restores the store to its initial state. */
  reset: () => void;
}
