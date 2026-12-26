/**
 * Mock bookings for the My trips screen until the bookings API exists
 *
 * One of each status, on tours from mockTours. Amounts are the tour price
 * times seats. Shown alongside bookings made on the device. Some carry
 * traveler details and some don't, like bookings saved by older app versions.
 */

import type { Booking } from "@/store/trips";

export const mockBookings: readonly Booking[] = [
  {
    reference: "TN-2027-1042",
    tourId: "alleppey-houseboat-retreat",
    departureDate: "2027-01-22",
    returnDate: "2027-01-25",
    seats: 2,
    amount: 37800,
    status: "confirmed",
    bookedAt: Date.parse("2026-11-28T10:30:00Z"),
    lead: { name: "Sneha Krishnan", email: "sneha.k@example.com", phone: "9876543210" },
    guests: [{ name: "Arjun Krishnan", ageGroup: "adult" }],
    specialRequests: "Vegetarian meals requested",
    paymentMethod: "upi",
  },
  {
    reference: "TN-2027-1041",
    tourId: "coorg-weekend-escape",
    departureDate: "2027-01-15",
    returnDate: "2027-01-17",
    seats: 2,
    amount: 25000,
    status: "pending",
    bookedAt: Date.parse("2026-11-26T08:15:00Z"),
    lead: { name: "Rahul Menon", email: "rahul.menon@example.com", phone: "9123456780" },
    guests: [{ name: "Diya Menon", ageGroup: "child" }],
    paymentMethod: "card",
  },
  {
    reference: "TN-2026-1036",
    tourId: "coorg-weekend-escape",
    departureDate: "2026-08-15",
    returnDate: "2026-08-17",
    seats: 2,
    amount: 25000,
    status: "completed",
    bookedAt: Date.parse("2026-07-20T12:00:00Z"),
    lead: { name: "Rahul Menon", email: "rahul.menon@example.com", phone: "9123456780" },
    guests: [{ name: "Priya Menon", ageGroup: "adult" }],
    paymentMethod: "upi",
  },
  {
    reference: "TN-2026-1018",
    tourId: "pink-city-heritage-walk",
    departureDate: "2026-03-06",
    returnDate: "2026-03-08",
    seats: 1,
    amount: 14200,
    status: "completed",
    bookedAt: Date.parse("2026-02-01T09:00:00Z"),
  },
  {
    reference: "TN-2027-1039",
    tourId: "goa-beach-hopper",
    departureDate: "2027-01-08",
    returnDate: "2027-01-11",
    seats: 3,
    amount: 47400,
    status: "cancelled",
    bookedAt: Date.parse("2026-11-12T16:45:00Z"),
  },
];
