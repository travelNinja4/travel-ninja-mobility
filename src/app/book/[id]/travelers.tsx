import { Redirect, router, useLocalSearchParams } from "expo-router";

import TravelerDetails from "@/components/TravelerDetails";
import { findMockTour } from "@/constants/mockTours";
import { useBookingStore } from "@/store/booking";

export default function TravelerDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tour = findMockTour(id);

  const tourId = useBookingStore((s) => s.tourId);
  const seats = useBookingStore((s) => s.seats);
  const lead = useBookingStore((s) => s.lead);
  const guests = useBookingStore((s) => s.guests);
  const specialRequests = useBookingStore((s) => s.specialRequests);
  const updateLead = useBookingStore((s) => s.updateLead);
  const updateGuest = useBookingStore((s) => s.updateGuest);
  const setSpecialRequests = useBookingStore((s) => s.setSpecialRequests);

  if (!tour) return <Redirect href="/explore" />;
  // Deep link or web refresh mid-flow: the draft is gone, so start from seats.
  if (tourId !== tour.id) {
    return <Redirect href={{ pathname: "/book/[id]", params: { id: tour.id } }} />;
  }

  return (
    <TravelerDetails
      seats={seats}
      total={tour.price * seats}
      lead={lead}
      guests={guests}
      specialRequests={specialRequests}
      onChangeLead={updateLead}
      onChangeGuest={updateGuest}
      onChangeSpecialRequests={setSpecialRequests}
      onBack={() =>
        router.canGoBack()
          ? router.back()
          : router.replace({ pathname: "/book/[id]", params: { id: tour.id } })
      }
      onContinue={() => router.push({ pathname: "/book/[id]/payment", params: { id: tour.id } })}
    />
  );
}
