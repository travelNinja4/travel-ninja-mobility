import { router } from "expo-router";
import { useCallback, useMemo } from "react";

import Trips from "@/components/Trips";
import { useTripsStore } from "@/store/trips";
import { mergeTrips } from "@/utils/mergeTrips";
import type { Trip } from "@/utils/tripFilter";

export default function TripsScreen() {
  const bookings = useTripsStore((state) => state.bookings);
  const trips = useMemo(() => mergeTrips(bookings), [bookings]);

  const openTrip = useCallback(
    (trip: Trip) =>
      router.push({
        pathname: "/trips/[reference]",
        params: { reference: trip.booking.reference },
      }),
    [],
  );
  const goExplore = useCallback(() => router.navigate("/explore"), []);

  return <Trips trips={trips} onTripPress={openTrip} onExplore={goExplore} />;
}
