import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";

import TravelerDetails from "@/components/TravelerDetails";
import { phoneCountry } from "@/constants/phoneCountry";
import { useBookingStore } from "@/store/booking";
import { useProfileStore } from "@/store/profile";
import { fromApiPhoneNumber } from "@/utils/phoneNumber";
import { useTour } from "@/utils/useTour";

export default function TravelerDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tour } = useTour(id);

  const tourId = useBookingStore((s) => s.tourId);
  const seats = useBookingStore((s) => s.seats);
  const lead = useBookingStore((s) => s.lead);
  const guests = useBookingStore((s) => s.guests);
  const specialRequests = useBookingStore((s) => s.specialRequests);
  const updateLead = useBookingStore((s) => s.updateLead);
  const updateGuest = useBookingStore((s) => s.updateGuest);
  const setSpecialRequests = useBookingStore((s) => s.setSpecialRequests);

  // The account holder usually travels. Only blanks are filled, so nothing typed is lost.
  const profile = useProfileStore((s) => s.profile);
  useEffect(() => {
    if (!profile || !tourId) return;
    const { lead: current } = useBookingStore.getState();
    updateLead({
      name: current.name || profile.fullName,
      email: current.email || profile.email,
      phone: current.phone || fromApiPhoneNumber(profile.phoneNumber, phoneCountry),
    });
  }, [profile, tourId, updateLead]);

  // Deep link or web refresh mid-flow: the draft is gone, so start from seats, which loads the tour.
  if (!tour || tourId !== tour.id) {
    return <Redirect href={{ pathname: "/book/[id]", params: { id } }} />;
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
