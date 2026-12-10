import { router, Stack, useLocalSearchParams } from "expo-router";

import ScreenPlaceholder from "@/components/ScreenPlaceholder";
import TourDetail from "@/components/TourDetail";
import { findMockTour } from "@/constants/mockTours";

// Opened from a shared link or a web refresh there's no history to pop.
const goBack = () => (router.canGoBack() ? router.back() : router.replace("/explore"));

export default function TourDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // TODO: fetch from the tours API.
  const tour = findMockTour(id);

  if (!tour) {
    return (
      <>
        <Stack.Screen options={{ headerShown: true, title: "Tour" }} />
        <ScreenPlaceholder
          title="Tour not found"
          description="This tour may have been removed, or the link is incorrect."
          withTopInset={false}
        />
      </>
    );
  }

  return (
    <TourDetail
      tour={tour}
      onBack={goBack}
      onSelectSeats={() => router.push({ pathname: "/book/[id]", params: { id: tour.id } })}
    />
  );
}
