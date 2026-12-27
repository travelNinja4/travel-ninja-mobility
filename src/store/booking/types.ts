import type { Booking } from "@/store/trips";
import type { Gender } from "@/utils/authApi";
import type { SeatHold } from "@/utils/bookingsApi";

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
  /** Missing until picked. Only adults need one. */
  gender?: Gender;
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
  /** The unpaid booking being paid for; null until the server has held the seats. */
  hold: SeatHold | null;
  /** Set once payment succeeds; drives the confirmation screen. */
  confirmation: Booking | null;

  /** Starts a fresh booking unless one for this tour is already in progress. */
  startBooking: (tourId: string) => void;
  /** Also grows or trims the guest list, keeping names already entered, and drops the hold. */
  setSeats: (seats: number) => void;
  updateLead: (patch: Partial<LeadTraveler>) => void;
  updateGuest: (index: number, patch: Partial<Guest>) => void;
  setSpecialRequests: (text: string) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  setHold: (hold: SeatHold | null) => void;
  confirmBooking: (confirmation: Booking) => void;

  /** Restores the store to its initial state. */
  reset: () => void;
}
