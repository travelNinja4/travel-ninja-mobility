import { router } from "expo-router";

import Favorites from "@/components/Favorites";
import { findMockTour, type Tour } from "@/constants/mockTours";
import { useFavoritesStore } from "@/store/favorites";

export default function FavoritesScreen() {
  const savedAt = useFavoritesStore((state) => state.savedAt);
  const removeFavorite = useFavoritesStore((state) => state.removeFavorite);

  // Most recently saved first. Ids for tours that no longer exist are skipped.
  // TODO: fetch from the tours API instead of the mocks.
  const tours = Object.keys(savedAt)
    .sort((a, b) => savedAt[b] - savedAt[a])
    .map(findMockTour)
    .filter((tour): tour is Tour => tour !== undefined);

  return (
    <Favorites
      tours={tours}
      onTourPress={(tour) => router.push({ pathname: "/tours/[id]", params: { id: tour.id } })}
      onRemove={(tour) => removeFavorite(tour.id)}
      onExplore={() => (router.canGoBack() ? router.back() : router.replace("/explore"))}
    />
  );
}
