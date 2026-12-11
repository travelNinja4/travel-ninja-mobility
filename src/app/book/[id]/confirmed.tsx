import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { BackHandler } from "react-native";

import BookingConfirmed from "@/components/BookingConfirmed";
import { findMockTour } from "@/constants/mockTours";
import { useBookingStore } from "@/store/booking";

const backToExplore = () => router.dismissTo("/explore");

export default function BookingConfirmedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tour = findMockTour(id);
  const confirmation = useBookingStore((s) => s.confirmation);

  // Android back leaves the finished flow for Explore rather than the tour page.
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      backToExplore();
      return true;
    });
    return () => subscription.remove();
  }, []);

  if (!tour || !confirmation || confirmation.tourId !== tour.id) {
    return <Redirect href={tour ? { pathname: "/tours/[id]", params: { id } } : "/explore"} />;
  }

  return (
    <BookingConfirmed
      reference={confirmation.reference}
      tourTitle={tour.title}
      departureDate={tour.departureDate}
      seats={confirmation.seats}
      amount={confirmation.amount}
      agency={tour.agency}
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
