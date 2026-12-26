import type { Guest, LeadTraveler, PaymentMethod } from "@/store/booking";
import type { Tour } from "@/utils/toursApi";

export type BookingStatus = "confirmed" | "pending" | "completed" | "cancelled";

/** The parts of a tour a trip shows. */
export type BookedTour = Pick<Tour, "id" | "title" | "image" | "agency" | "cancellationPolicy">;

/** A seat booking on one departure of a tour. */
export interface Booking {
  /** Human-readable id shown to the traveler, e.g. TN-2027-1042. */
  reference: string;
  tourId: string;
  /** ISO dates, YYYY-MM-DD. Copied from the tour so the trip keeps its dates if the tour changes. */
  departureDate: string;
  returnDate: string;
  seats: number;
  /** Rupees charged. */
  amount: number;
  status: BookingStatus;
  /** When the booking was made (ms since epoch). */
  bookedAt: number;

  // Optional: bookings saved before these fields existed don't have them.
  /** Copied because the API stops returning a tour once it departs. */
  tour?: BookedTour;
  lead?: LeadTraveler;
  /** Everyone after the lead traveler, one per extra seat. */
  guests?: Guest[];
  specialRequests?: string;
  paymentMethod?: PaymentMethod;
  /** When the traveler cancelled (ms since epoch). */
  cancelledAt?: number;
}

export interface TripsState {
  /** Bookings made on this device, most recent first. */
  bookings: Booking[];

  /** Records a new booking. A booking with the same reference is replaced. */
  addBooking: (booking: Booking) => void;

  /**
   * Marks a booking cancelled. Works for bookings not made on this device
   * too (the mocks): a cancelled copy is stored, which takes precedence.
   */
  cancelBooking: (booking: Booking) => void;

  /** Restores the store to its initial state. */
  reset: () => void;
}
