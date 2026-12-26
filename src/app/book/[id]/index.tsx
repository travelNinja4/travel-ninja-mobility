import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";

import SelectSeats from "@/components/SelectSeats";
import TourDetailStatus from "@/components/TourDetailStatus";
import { useBookingStore } from "@/store/booking";
import { useProfileStore } from "@/store/profile";
import { isBookable } from "@/utils/toursApi";
import { useTour } from "@/utils/useTour";

export default function SelectSeatsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tour, preview, error, notFound, retry } = useTour(id);
  const loadedId = tour?.id;

  const tourId = useBookingStore((s) => s.tourId);
  const seats = useBookingStore((s) => s.seats);
  const finished = useBookingStore((s) => s.confirmation !== null);
  const startBooking = useBookingStore((s) => s.startBooking);
  const setSeats = useBookingStore((s) => s.setSeats);

  useEffect(() => {
    // By id: a refreshed copy of the same tour must not restart the booking.
    if (loadedId) startBooking(loadedId);
  }, [loadedId, startBooking]);

  // A step early, so the traveler form can open already filled in.
  const loadProfile = useProfileStore((s) => s.load);
  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const goBack = () =>
    router.canGoBack()
      ? router.back()
      : router.replace({ pathname: "/tours/[id]", params: { id } });

  if (notFound) return <Redirect href="/explore" />;
  // Usually loaded by the tour screen already; not after a web refresh or from a trip.
  if (!tour) {
    return <TourDetailStatus preview={preview} error={error} onRetry={retry} onBack={goBack} />;
  }
  if (!isBookable(tour)) return <Redirect href={{ pathname: "/tours/[id]", params: { id } }} />;
  // First render, before the effect has started (or restarted) this tour's booking.
  if (tourId !== tour.id || finished) return null;

  return (
    <SelectSeats
      tour={tour}
      seats={seats}
      onChangeSeats={setSeats}
      onBack={goBack}
      onContinue={() => router.push({ pathname: "/book/[id]/travelers", params: { id: tour.id } })}
      // TODO: open the agency chat once messaging exists.
      onMessageAgency={() => {}}
    />
  );
}
