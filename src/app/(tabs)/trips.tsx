import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";

import Trips from "@/components/Trips";
import { useTripsStore } from "@/store/trips";
import type { Trip } from "@/utils/tripFilter";

const openTrip = (trip: Trip) =>
  router.push({ pathname: "/trips/[id]", params: { id: String(trip.booking.id) } });
const goExplore = () => router.navigate("/explore");

export default function TripsScreen() {
  const bookings = useTripsStore((state) => state.bookings);
  const loaded = useTripsStore((state) => state.loaded);
  const error = useTripsStore((state) => state.error);
  const load = useTripsStore((state) => state.load);
  const reload = useTripsStore((state) => state.reload);
  const [refreshing, setRefreshing] = useState(false);

  // Tabs stay mounted, so check on every visit rather than once.
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const trips = useMemo(
    () => bookings.map((booking) => ({ booking, tour: booking.tour })),
    [bookings],
  );

  const refresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  return (
    <Trips
      trips={trips}
      loading={!loaded}
      error={error}
      refreshing={refreshing}
      onRefresh={() => void refresh()}
      onRetry={() => void reload()}
      onTripPress={openTrip}
      onExplore={goExplore}
    />
  );
}
