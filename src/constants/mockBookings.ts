/**
 * Sample bookings for tests: one of each status, on tours from mockTours
 *
 * Some have travelers, as from the booking details, and some don't, as from the list.
 */

import type { Booking } from "@/store/trips";

import { findMockTour, type MockTour } from "./mockTours";

const bookings: readonly Omit<Booking, "tour" | "paymentStatus">[] = [
  {
    id: 1042,
    reference: "TN-2027-1042",
    tourId: "alleppey-houseboat-retreat",
    departureDate: "2027-01-22",
    returnDate: "2027-01-25",
    seats: 2,
    adults: 2,
    children: 0,
    amount: 37800,
    status: "confirmed",
    lead: { name: "Sneha Krishnan", email: "sneha.k@example.com", phone: "9876543210" },
    guests: [{ name: "Arjun Krishnan", ageGroup: "adult" }],
    specialRequests: "Vegetarian meals requested",
    paymentMethod: "upi",
  },
  {
    id: 1041,
    reference: "TN-2027-1041",
    tourId: "coorg-weekend-escape",
    departureDate: "2027-01-15",
    returnDate: "2027-01-17",
    seats: 2,
    adults: 1,
    children: 1,
    amount: 25000,
    status: "pending",
    lead: { name: "Rahul Menon", email: "rahul.menon@example.com", phone: "9123456780" },
    guests: [{ name: "Diya Menon", ageGroup: "child" }],
    paymentMethod: "card",
  },
  {
    id: 1036,
    reference: "TN-2026-1036",
    tourId: "coorg-weekend-escape",
    departureDate: "2026-08-15",
    returnDate: "2026-08-17",
    seats: 2,
    adults: 2,
    children: 0,
    amount: 25000,
    status: "completed",
    lead: { name: "Rahul Menon", email: "rahul.menon@example.com", phone: "9123456780" },
    guests: [{ name: "Priya Menon", ageGroup: "adult" }],
    paymentMethod: "upi",
  },
  {
    id: 1018,
    reference: "TN-2026-1018",
    tourId: "pink-city-heritage-walk",
    departureDate: "2026-03-06",
    returnDate: "2026-03-08",
    seats: 1,
    adults: 1,
    children: 0,
    amount: 14200,
    status: "completed",
  },
  {
    id: 1039,
    reference: "TN-2027-1039",
    tourId: "goa-beach-hopper",
    departureDate: "2027-01-08",
    returnDate: "2027-01-11",
    seats: 3,
    adults: 3,
    children: 0,
    amount: 47400,
    status: "cancelled",
  },
];

export const mockBookings: readonly Booking[] = bookings.map((booking) => ({
  ...booking,
  tour: findMockTour(booking.tourId) as MockTour,
  paymentStatus: "paid",
}));
