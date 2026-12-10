import { router } from "expo-router";
import { useCallback, useMemo } from "react";

import Trips from "@/components/Trips";
import { mockBookings } from "@/constants/mockBookings";
import { findMockTour } from "@/constants/mockTours";
import { useTripsStore } from "@/store/trips";
import type { Trip } from "@/utils/tripFilter";

export default function TripsScreen() {
  const bookings = useTripsStore((state) => state.bookings);

  // Bookings made on this device, then the mocks. Bookings for tours that no
  // longer exist are skipped. TODO: fetch from the bookings API instead.
  const trips = useMemo(() => {
    const seen = new Set<string>();
    const result: Trip[] = [];
    for (const booking of [...bookings, ...mockBookings]) {
      const tour = findMockTour(booking.tourId);
      if (!tour || seen.has(booking.reference)) continue;
      seen.add(booking.reference);
      result.push({ booking, tour });
    }
    return result;
  }, [bookings]);

  // TODO: open the booking detail screen once it exists.
  const openTrip = useCallback(
    (trip: Trip) => router.push({ pathname: "/tours/[id]", params: { id: trip.tour.id } }),
    [],
  );
  const goExplore = useCallback(() => router.navigate("/explore"), []);

  return <Trips trips={trips} onTripPress={openTrip} onExplore={goExplore} />;
}
