import { router } from "expo-router";

import Explore from "@/components/Explore";
import { mockTours } from "@/constants/mockTours";

// TODO: replace mocks with the signed-in user and the featured-tours API.
const MOCK_FIRST_NAME = "Sneha";

export default function ExploreScreen() {
  return (
    <Explore
      tours={mockTours}
      firstName={MOCK_FIRST_NAME}
      onTourPress={(tour) => router.push({ pathname: "/tours/[id]", params: { id: tour.id } })}
    />
  );
}
