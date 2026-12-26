import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { BackHandler } from "react-native";

import BookingConfirmed from "@/components/BookingConfirmed";
import { useBookingStore } from "@/store/booking";
import { useTripsStore } from "@/store/trips";

const backToExplore = () => router.dismissTo("/explore");

export default function BookingConfirmedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const confirmation = useBookingStore((s) => s.confirmation);
  // The booking's own copy of the tour, so this screen survives the tour being withdrawn.
  const booking = useTripsStore((s) =>
    s.bookings.find((b) => b.reference === confirmation?.reference),
  );

  // Android back leaves the finished flow for Explore rather than the tour page.
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      backToExplore();
      return true;
    });
    return () => subscription.remove();
  }, []);

  if (!confirmation || !booking?.tour || confirmation.tourId !== id) {
    return <Redirect href={{ pathname: "/tours/[id]", params: { id } }} />;
  }

  return (
    <BookingConfirmed
      reference={confirmation.reference}
      tourTitle={booking.tour.title}
      departureDate={booking.departureDate}
      seats={confirmation.seats}
      amount={confirmation.amount}
      agency={booking.tour.agency ?? "Tour agency"}
      // Trips underneath, so back from the trip lands on the list rather than the finished flow.
      onViewTrip={() => {
        router.dismissTo("/trips");
        router.push({
          pathname: "/trips/[reference]",
          params: { reference: confirmation.reference },
        });
      }}
      // TODO: open the agency chat once messaging exists.
      onMessageAgency={() => {}}
      onBackToExplore={backToExplore}
    />
  );
}
