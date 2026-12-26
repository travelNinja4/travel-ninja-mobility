import { router, Stack, useLocalSearchParams } from "expo-router";

import ScreenPlaceholder from "@/components/ScreenPlaceholder";
import TourDetail from "@/components/TourDetail";
import TourDetailStatus from "@/components/TourDetailStatus";
import { useTour } from "@/utils/useTour";

// Opened from a shared link or a web refresh there's no history to pop.
const goBack = () => (router.canGoBack() ? router.back() : router.replace("/explore"));

export default function TourDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tour, preview, error, notFound, retry } = useTour(id);

  if (notFound) {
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

  if (!tour) {
    return <TourDetailStatus preview={preview} error={error} onRetry={retry} onBack={goBack} />;
  }

  return (
    <TourDetail
      tour={tour}
      onBack={goBack}
      onSelectSeats={() => router.push({ pathname: "/book/[id]", params: { id: tour.id } })}
    />
  );
}
