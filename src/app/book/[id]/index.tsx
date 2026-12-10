import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";

import SelectSeats from "@/components/SelectSeats";
import { findMockTour } from "@/constants/mockTours";
import { useBookingStore } from "@/store/booking";

export default function SelectSeatsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // TODO: fetch from the tours API.
  const tour = findMockTour(id);

  const tourId = useBookingStore((s) => s.tourId);
  const seats = useBookingStore((s) => s.seats);
  const finished = useBookingStore((s) => s.confirmation !== null);
  const startBooking = useBookingStore((s) => s.startBooking);
  const setSeats = useBookingStore((s) => s.setSeats);

  useEffect(() => {
    if (tour) startBooking(tour.id);
  }, [tour, startBooking]);

  if (!tour) return <Redirect href="/explore" />;
  // First render, before the effect has started (or restarted) this tour's booking.
  if (tourId !== tour.id || finished) return null;

  return (
    <SelectSeats
      tour={tour}
      seats={seats}
      onChangeSeats={setSeats}
      onBack={() =>
        router.canGoBack()
          ? router.back()
          : router.replace({ pathname: "/tours/[id]", params: { id: tour.id } })
      }
      onContinue={() => router.push({ pathname: "/book/[id]/travelers", params: { id: tour.id } })}
      // TODO: open the agency chat once messaging exists.
      onMessageAgency={() => {}}
    />
  );
}
