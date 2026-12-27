import type { Guest, LeadTraveler, PaymentMethod } from "@/store/booking";
import type { Tour } from "@/utils/toursApi";

/** `pending` is held but unpaid; `expired` was never paid, so its seats were released. */
export type BookingStatus = "confirmed" | "pending" | "expired" | "completed" | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "refunded";

/** The parts of a tour a trip shows. */
export type BookedTour = Pick<Tour, "id" | "title" | "image" | "agency" | "cancellationPolicy">;

/** A seat booking on one departure of a tour. */
export interface Booking {
  id: number;
  /** Shown to the traveler, e.g. TN-2027-1042. */
  reference: string;
  tourId: string;
  /** The booking's own copy, because the API stops returning a tour once it departs. */
  tour: BookedTour;
  /** ISO dates, YYYY-MM-DD. */
  departureDate: string;
  returnDate: string;
  seats: number;
  /** The seats, split by age group. */
  adults: number;
  children: number;
  /** Rupees charged. */
  amount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;

  // Missing until the booking's details are loaded; the list doesn't have them.
  lead?: LeadTraveler;
  /** Everyone after the lead traveler, one per extra seat. */
  guests?: Guest[];
  specialRequests?: string;
  paymentMethod?: PaymentMethod;

  /** When the traveler cancelled in this app (ms since epoch). */
  cancelledAt?: number;
}

export interface TripsState {
  /** In no particular order; see `groupTrips`. */
  bookings: Booking[];
  /** Whether `bookings` has the whole list, not just ones opened or made since launch. */
  loaded: boolean;
  /** Message of the last failed load, ready to show. */
  error: string | null;

  /** Fetches the list unless a recent copy is here or on its way. Never rejects; see `error`. */
  load: () => Promise<void>;
  /** Fetches it again, e.g. on pull to refresh. */
  reload: () => Promise<void>;
  /** Adds a booking, or brings the copy already here up to date. */
  saveBooking: (booking: Booking) => void;
  /** Marks a booking cancelled in this app only. */
  cancelBooking: (booking: Booking) => void;

  /** Forgets every booking, including ones still loading. */
  reset: () => void;
}
