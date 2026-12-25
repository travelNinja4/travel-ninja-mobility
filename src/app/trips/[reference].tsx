import { router, Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo } from "react";

import ScreenPlaceholder from "@/components/ScreenPlaceholder";
import TripDetail from "@/components/TripDetail";
import { useTripsStore } from "@/store/trips";
import { confirmAction } from "@/utils/confirmAction";
import { mergeTrips } from "@/utils/mergeTrips";
import type { Trip } from "@/utils/tripFilter";

export default function TripDetailScreen() {
  const { reference } = useLocalSearchParams<{ reference: string }>();
  const bookings = useTripsStore((state) => state.bookings);
  const cancelBooking = useTripsStore((state) => state.cancelBooking);

  // Re-derived from the store, so the screen updates as soon as a cancellation lands.
  const trip = useMemo(
    () => mergeTrips(bookings).find((t) => t.booking.reference === reference),
    [bookings, reference],
  );

  const openTour = useCallback(
    (t: Trip) => router.push({ pathname: "/tours/[id]", params: { id: t.tour.id } }),
    [],
  );

  // Seat picker for the tour's next departure; the booking flow takes it from there.
  const bookAgain = useCallback(
    (t: Trip) => router.push({ pathname: "/book/[id]", params: { id: t.tour.id } }),
    [],
  );

  const requestCancellation = useCallback(
    async (t: Trip) => {
      const confirmed = await confirmAction({
        title: "Cancel this booking?",
        message: [`${t.tour.title} · ${t.booking.reference}`, t.tour.cancellationPolicy]
          .filter(Boolean)
          .join("\n\n"),
        confirmLabel: "Cancel booking",
        cancelLabel: "Keep booking",
        destructive: true,
      });
      if (confirmed) cancelBooking(t.booking);
    },
    [cancelBooking],
  );

  if (!trip) {
    return (
      <>
        <Stack.Screen options={{ title: "Trip" }} />
        <ScreenPlaceholder
          title="Trip not found"
          description="This booking may have been removed, or the link is incorrect."
          withTopInset={false}
        />
      </>
    );
  }

  return (
    <TripDetail
      trip={trip}
      onTourInfo={openTour}
      onRequestCancellation={requestCancellation}
      onBookAgain={bookAgain}
    />
  );
}
