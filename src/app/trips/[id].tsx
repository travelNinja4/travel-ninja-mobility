import { router, Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo } from "react";

import LoadStatus from "@/components/LoadStatus";
import ScreenPlaceholder from "@/components/ScreenPlaceholder";
import TripDetail from "@/components/TripDetail";
import { useTripsStore } from "@/store/trips";
import { confirmAction } from "@/utils/confirmAction";
import type { Trip } from "@/utils/tripFilter";
import { useBooking } from "@/utils/useBooking";

export default function TripDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { booking, error, notFound, refreshing, refresh } = useBooking(id);
  const cancelBooking = useTripsStore((state) => state.cancelBooking);
  const trip = useMemo(() => booking && { booking, tour: booking.tour }, [booking]);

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

  if (!trip && !notFound) {
    return <LoadStatus label="Loading your trip" error={error} onRetry={() => void refresh()} />;
  }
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
      onRefresh={() => void refresh()}
      refreshing={refreshing}
      refreshError={error}
    />
  );
}
