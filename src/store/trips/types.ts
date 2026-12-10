export type BookingStatus = "confirmed" | "pending" | "completed" | "cancelled";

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
}

export interface TripsState {
  /** Bookings made on this device, most recent first. */
  bookings: Booking[];

  /** Records a new booking. A booking with the same reference is replaced. */
  addBooking: (booking: Booking) => void;

  /** Restores the store to its initial state. */
  reset: () => void;
}
