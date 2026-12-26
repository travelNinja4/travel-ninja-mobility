import { router } from "expo-router";
import { useEffect, useMemo } from "react";

import Favorites from "@/components/Favorites";
import { findMockTour } from "@/constants/mockTours";
import { useFavoritesStore } from "@/store/favorites";
import { useToursStore } from "@/store/tours";
import type { TourSummary } from "@/utils/toursApi";
import { isApiTourId } from "@/utils/useTour";

export default function FavoritesScreen() {
  const savedAt = useFavoritesStore((state) => state.savedAt);
  const removeFavorite = useFavoritesStore((state) => state.removeFavorite);
  const loaded = useToursStore((state) => state.tours);
  const previews = useToursStore((state) => state.previews);
  const errors = useToursStore((state) => state.errors);
  const load = useToursStore((state) => state.load);
  const preload = useToursStore((state) => state.preload);

  // Most recently saved first.
  const ids = useMemo(
    () => Object.keys(savedAt).sort((a, b) => savedAt[b] - savedAt[a]),
    [savedAt],
  );

  const loadAll = () => ids.filter(isApiTourId).forEach((id) => void load(id));
  useEffect(() => {
    ids.filter(isApiTourId).forEach((id) => void load(id));
  }, [ids, load]);

  // Tours that no longer exist are skipped.
  const tours: TourSummary[] = [];
  let loading = false;
  let error: string | undefined;
  for (const id of ids) {
    const tour = loaded[id] ?? previews[id] ?? findMockTour(id);
    if (tour) tours.push(tour);
    else if (!isApiTourId(id)) continue;
    else if (!errors[id]) loading = true;
    else if (!errors[id].notFound) error = errors[id].message;
  }

  return (
    <Favorites
      tours={tours}
      loading={loading}
      error={error}
      onRetry={loadAll}
      onTourPress={(tour) => {
        if (isApiTourId(tour.id)) preload(tour);
        router.push({ pathname: "/tours/[id]", params: { id: tour.id } });
      }}
      onRemove={(tour) => removeFavorite(tour.id)}
      onExplore={() => (router.canGoBack() ? router.back() : router.replace("/explore"))}
    />
  );
}
