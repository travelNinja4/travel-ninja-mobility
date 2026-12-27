import { Redirect, router, useLocalSearchParams } from "expo-router";

import Payment from "@/components/Payment";
import { useBookingStore } from "@/store/booking";
import { useTripsStore } from "@/store/trips";
import { payBooking } from "@/utils/bookingsApi";
import { isBookable, type Tour } from "@/utils/toursApi";
import { useTour } from "@/utils/useTour";

export default function PaymentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tour } = useTour(id);

  const tourId = useBookingStore((s) => s.tourId);
  const hold = useBookingStore((s) => s.hold);
  const paymentMethod = useBookingStore((s) => s.paymentMethod);
  const setPaymentMethod = useBookingStore((s) => s.setPaymentMethod);
  const confirmBooking = useBookingStore((s) => s.confirmBooking);
  const saveBooking = useTripsStore((s) => s.saveBooking);

  // No seats held: a deep link, a refresh, or traveler details were skipped.
  if (!tour || !isBookable(tour) || tourId !== tour.id || !hold) {
    return <Redirect href={{ pathname: "/book/[id]", params: { id } }} />;
  }

  const pay = async (paidTour: Tour, bookingId: number) => {
    // Never cancelled: once paid, the customer must see the confirmation.
    const booking = await payBooking(bookingId, paymentMethod);
    confirmBooking(booking);
    const { cancellationPolicy } = paidTour;
    saveBooking({ ...booking, tour: { ...booking.tour, cancellationPolicy } });
    // Unwind the booking steps first so back from the confirmation can't reopen payment.
    router.dismissTo({ pathname: "/tours/[id]", params: { id: paidTour.id } });
    router.push({ pathname: "/book/[id]/confirmed", params: { id: paidTour.id } });
  };

  return (
    <Payment
      tourTitle={tour.title}
      seats={hold.seats}
      total={hold.subtotal}
      fees={hold.fees}
      method={paymentMethod}
      onChangeMethod={setPaymentMethod}
      onBack={() =>
        router.canGoBack()
          ? router.back()
          : router.replace({ pathname: "/book/[id]/travelers", params: { id: tour.id } })
      }
      onPay={() => pay(tour, hold.bookingId)}
      onRestart={() => router.dismissTo({ pathname: "/tours/[id]", params: { id: tour.id } })}
    />
  );
}
