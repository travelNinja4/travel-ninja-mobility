import { Redirect, router, useLocalSearchParams } from "expo-router";

import Payment from "@/components/Payment";
import { findMockTour, type Tour } from "@/constants/mockTours";
import { useBookingStore } from "@/store/booking";
import { useTripsStore } from "@/store/trips";
import { bookingReference } from "@/utils/bookingReference";

/** Stand-in for the payment gateway round trip. */
const MOCK_PAYMENT_DELAY_MS = 900;

export default function PaymentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tour = findMockTour(id);

  const tourId = useBookingStore((s) => s.tourId);
  const seats = useBookingStore((s) => s.seats);
  const paymentMethod = useBookingStore((s) => s.paymentMethod);
  const lead = useBookingStore((s) => s.lead);
  const guests = useBookingStore((s) => s.guests);
  const specialRequests = useBookingStore((s) => s.specialRequests);
  const setPaymentMethod = useBookingStore((s) => s.setPaymentMethod);
  const confirmBooking = useBookingStore((s) => s.confirmBooking);
  const addBooking = useTripsStore((s) => s.addBooking);

  if (!tour) return <Redirect href="/explore" />;
  // No draft (deep link or refresh), or traveler details were skipped.
  if (tourId !== tour.id || !lead.name) {
    return <Redirect href={{ pathname: "/book/[id]", params: { id: tour.id } }} />;
  }

  const total = tour.price * seats;

  // TODO: create the booking and charge through the payment gateway.
  const pay = async (paidTour: Tour) => {
    await new Promise((resolve) => setTimeout(resolve, MOCK_PAYMENT_DELAY_MS));
    const reference = bookingReference(paidTour.departureDate);
    confirmBooking({ reference, tourId: paidTour.id, seats, amount: total, paymentMethod });
    addBooking({
      reference,
      tourId: paidTour.id,
      departureDate: paidTour.departureDate,
      returnDate: paidTour.returnDate,
      seats,
      amount: total,
      status: "confirmed",
      bookedAt: Date.now(),
      lead,
      guests,
      specialRequests: specialRequests.trim() || undefined,
      paymentMethod,
    });
    // Unwind the booking steps first so back from the confirmation can't reopen payment.
    router.dismissTo({ pathname: "/tours/[id]", params: { id: paidTour.id } });
    router.push({ pathname: "/book/[id]/confirmed", params: { id: paidTour.id } });
  };

  return (
    <Payment
      tourTitle={tour.title}
      seats={seats}
      total={total}
      method={paymentMethod}
      onChangeMethod={setPaymentMethod}
      onBack={() =>
        router.canGoBack()
          ? router.back()
          : router.replace({ pathname: "/book/[id]/travelers", params: { id: tour.id } })
      }
      onPay={() => pay(tour)}
    />
  );
}
