import { router } from "expo-router";

import Explore from "@/components/Explore";
import { useSessionStore } from "@/store/session";
import { useToursStore } from "@/store/tours";

export default function ExploreScreen() {
  // Login already returns the name, so the greeting needs no profile request.
  const firstName = useSessionStore((state) => state.user?.fullName.trim().split(/\s+/)[0]);
  const preload = useToursStore((state) => state.preload);

  return (
    <Explore
      firstName={firstName}
      onTourPress={(tour) => {
        preload(tour);
        router.push({ pathname: "/tours/[id]", params: { id: tour.id } });
      }}
    />
  );
}
