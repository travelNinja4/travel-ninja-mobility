import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { BackHandler } from "react-native";

import BookingConfirmed from "@/components/BookingConfirmed";
import { useBookingStore } from "@/store/booking";

const backToExplore = () => router.dismissTo("/explore");

export default function BookingConfirmedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const confirmation = useBookingStore((s) => s.confirmation);
  // Android back leaves the finished flow for Explore rather than the tour page.
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      backToExplore();
      return true;
    });
    return () => subscription.remove();
  }, []);

  if (!confirmation || confirmation.tourId !== id) {
    return <Redirect href={{ pathname: "/tours/[id]", params: { id } }} />;
  }

  return (
    <BookingConfirmed
      reference={confirmation.reference}
      tourTitle={confirmation.tour.title}
      departureDate={confirmation.departureDate}
      seats={confirmation.seats}
      amount={confirmation.amount}
      agency={confirmation.tour.agency ?? "Tour agency"}
      // Trips underneath, so back from the trip lands on the list rather than the finished flow.
      onViewTrip={() => {
        router.dismissTo("/trips");
        router.push({
          pathname: "/trips/[id]",
          params: { id: String(confirmation.id) },
        });
      }}
      // TODO: open the agency chat once messaging exists.
      onMessageAgency={() => {}}
      onBackToExplore={backToExplore}
    />
  );
}
