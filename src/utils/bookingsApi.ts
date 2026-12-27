/**
 * Bookings endpoints of the TravelNinja API: holding seats, paying for them and reading bookings
 *
 */

import { phoneCountry } from "@/constants/phoneCountry";
import type { AgeGroup, Guest, LeadTraveler, PaymentMethod } from "@/store/booking";
import type { Booking, BookingStatus, PaymentStatus } from "@/store/trips";
import { ApiError } from "@/utils/apiClient";
import type { Gender } from "@/utils/authApi";
import { authRequest } from "@/utils/authRequest";
import { withFriendlyMessage } from "@/utils/errorMessage";
import { fromApiPhoneNumber, toApiPhoneNumber } from "@/utils/phoneNumber";

export interface BookingDraft {
  tourId: string;
  lead: LeadTraveler;
  /** Everyone except the lead traveler. */
  guests: readonly Guest[];
  specialRequests: string;
}

/** Seats reserved for an unpaid booking. Amounts are in rupees and set by the server. */
export interface SeatHold {
  bookingId: number;
  /** Shown to the traveler. */
  reference: string;
  seats: number;
  subtotal: number;
  fees: number;
  total: number;
  /** ISO date and time after which the seats are released. */
  expiresAt: string | null;
}

interface CreateBookingBody {
  tourId: number;
  seats: number;
  leadTraveler: { fullName: string; email: string; phoneNumber: string };
  guests: ({ fullName: string } & (
    { ageGroup: "adult"; gender?: Gender } | { ageGroup: "child" }
  ))[];
  specialRequests?: string;
}

/** A booking in the list. Only the fields used here are listed. */
interface BookingListItem {
  id: number;
  reference: string;
  status: BookingStatus;
  tour: {
    id: number;
    title: string;
    departureDate: string;
    returnDate: string;
    coverImageUrl?: string | null;
  };
  agencyName?: string | null;
  seats: number;
  adults: number;
  children: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
}

/** A whole booking, which every other bookings endpoint answers with. */
interface BookingResponse extends BookingListItem {
  leadTraveler: { fullName: string; email: string; phoneNumber: string };
  /** Everyone, the lead traveler included. */
  travelers: {
    position: number;
    fullName: string;
    ageGroup: AgeGroup;
    gender?: Gender | null;
    isLead: boolean;
  }[];
  specialRequests?: string | null;
  subtotal: number;
  taxesAndFees: number;
  holdExpiresAt?: string | null;
  payment?: { method?: PaymentMethod | null } | null;
}

/** The most the API sends at once. */
const LIST_LIMIT = 50;

const CREATE_BOOKING_ERRORS: Record<string, string> = {
  TOUR_NOT_FOUND: "This tour is no longer available.",
  TOUR_NOT_BOOKABLE: "This tour has already started, so it can't be booked.",
  NOT_ENOUGH_SEATS: "There aren't enough seats left on this tour.",
};

const PAY_BOOKING_ERRORS: Record<string, string> = {
  BOOKING_EXPIRED: "Your seats were released, please try again.",
  BOOKING_NOT_FOUND: "We couldn't find this booking. Please start again.",
  BOOKING_NOT_PAYABLE: "This booking was cancelled. Please start again.",
  PAYMENTS_UNAVAILABLE: "Payments aren't available right now. Please try again later.",
};

const GET_BOOKING_ERRORS: Record<string, string> = {
  BOOKING_NOT_FOUND: "We couldn't find this booking on your account.",
};

/** Paying again can't fix these: the customer has to hold seats again. */
const NEEDS_NEW_BOOKING = ["BOOKING_EXPIRED", "BOOKING_NOT_FOUND", "BOOKING_NOT_PAYABLE"];

export const needsNewBooking = (error: unknown): boolean =>
  error instanceof ApiError && !!error.code && NEEDS_NEW_BOOKING.includes(error.code);

const toBody = ({ tourId, lead, guests, specialRequests }: BookingDraft): CreateBookingBody => ({
  tourId: Number(tourId),
  seats: guests.length + 1,
  leadTraveler: {
    fullName: lead.name.trim(),
    email: lead.email.trim(),
    phoneNumber: toApiPhoneNumber(lead.phone, phoneCountry),
  },
  guests: guests.map(({ name, ageGroup, gender }) =>
    ageGroup === "adult"
      ? { fullName: name.trim(), ageGroup, gender }
      : { fullName: name.trim(), ageGroup },
  ),
  specialRequests: specialRequests.trim() || undefined,
});

const fromListItem = ({ tour, ...item }: BookingListItem): Booking => ({
  id: item.id,
  reference: item.reference,
  status: item.status,
  tourId: String(tour.id),
  tour: {
    id: String(tour.id),
    title: tour.title,
    image: tour.coverImageUrl ?? null,
    agency: item.agencyName ?? null,
    // Not sent with a booking.
    cancellationPolicy: null,
  },
  departureDate: tour.departureDate,
  returnDate: tour.returnDate,
  seats: item.seats,
  adults: item.adults,
  children: item.children,
  amount: item.totalAmount,
  paymentStatus: item.paymentStatus,
});

const fromResponse = (booking: BookingResponse): Booking => ({
  ...fromListItem(booking),
  lead: {
    name: booking.leadTraveler.fullName,
    email: booking.leadTraveler.email,
    phone: fromApiPhoneNumber(booking.leadTraveler.phoneNumber, phoneCountry),
  },
  guests: booking.travelers
    .filter((traveler) => !traveler.isLead)
    .sort((a, b) => a.position - b.position)
    .map(({ fullName, ageGroup, gender }) => ({
      name: fullName,
      ageGroup,
      gender: gender ?? undefined,
    })),
  specialRequests: booking.specialRequests ?? undefined,
  paymentMethod: booking.payment?.method ?? undefined,
});

/**
 * Holds the seats for 15 minutes as a pending booking. Safe to call again after a
 * change or a timeout: the server replaces this customer's unpaid hold on the tour.
 */
export const createBooking = async (
  draft: BookingDraft,
  signal?: AbortSignal,
): Promise<SeatHold> => {
  const booking = await withFriendlyMessage(
    authRequest<BookingResponse>("/app/v1/bookings", {
      method: "POST",
      body: toBody(draft),
      signal,
    }),
    CREATE_BOOKING_ERRORS,
    "Some details aren't valid. Please check them and try again.",
  );
  return {
    bookingId: booking.id,
    reference: booking.reference,
    seats: booking.seats,
    subtotal: booking.subtotal,
    fees: booking.taxesAndFees,
    total: booking.totalAmount,
    expiresAt: booking.holdExpiresAt ?? null,
  };
};

/**
 * Pays for held seats and confirms the booking. Safe to repeat after a timeout:
 * a booking that is already paid comes back unchanged.
 *
 * TODO: the API marks it paid without moving money until a payment gateway exists.
 */
export const payBooking = async (bookingId: number, method: PaymentMethod): Promise<Booking> => {
  const booking = await withFriendlyMessage(
    authRequest<BookingResponse>(`/app/v1/bookings/${bookingId}/pay`, {
      method: "POST",
      body: { method },
    }),
    PAY_BOOKING_ERRORS,
    "We couldn't process this payment. Please try again.",
  );
  const paid = fromResponse(booking);
  // The server's differs from `method` when an earlier try, with another method, went through.
  return { ...paid, paymentMethod: paid.paymentMethod ?? method };
};

/** Every booking the customer has made, without travelers or payment method. */
export const fetchBookings = async (): Promise<Booking[]> => {
  // By id: a booking made meanwhile pushes the list down, so a page can repeat the last one's end.
  const bookings = new Map<number, Booking>();
  // All pages, because My trips counts and sorts by departure, and the API sorts by booking date.
  for (let offset = 0; ; offset += LIST_LIMIT) {
    const page = await authRequest<BookingListItem[]>(
      `/app/v1/bookings?limit=${LIST_LIMIT}&offset=${offset}`,
    );
    for (const item of page) bookings.set(item.id, fromListItem(item));
    if (page.length < LIST_LIMIT) return [...bookings.values()];
  }
};

/** One of the customer's own bookings, with everything about it. */
export const fetchBooking = async (id: string, signal?: AbortSignal): Promise<Booking> =>
  fromResponse(
    await withFriendlyMessage(
      authRequest<BookingResponse>(`/app/v1/bookings/${encodeURIComponent(id)}`, { signal }),
      GET_BOOKING_ERRORS,
      GET_BOOKING_ERRORS.BOOKING_NOT_FOUND,
    ),
  );

/** Seats still free when a booking failed for asking too many; otherwise undefined. */
export const seatsLeftFromError = (error: unknown): number | undefined => {
  if (!(error instanceof ApiError) || error.code !== "NOT_ENOUGH_SEATS") return undefined;
  const seatsLeft = error.details?.seatsLeft;
  return typeof seatsLeft === "number" ? seatsLeft : undefined;
};
