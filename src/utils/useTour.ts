/**
 * One tour for a screen: loads its details, with what is already known to show meanwhile
 *
 */

import { useEffect } from "react";

import { findMockTour } from "@/constants/mockTours";
import { useToursStore } from "@/store/tours";
import type { Tour, TourSummary } from "@/utils/toursApi";

/** API ids are numbers. The sample trips still point at sample tours, whose ids are words. */
export const isApiTourId = (id: string) => /^\d+$/.test(id);

export interface TourResult {
  tour?: Tour;
  /** What the tapped card showed, while `tour` loads. */
  preview?: TourSummary;
  /** Message to show with a retry. */
  error?: string;
  notFound: boolean;
  retry: () => void;
}

export const useTour = (id: string): TourResult => {
  const fromApi = isApiTourId(id);
  const loaded = useToursStore((state) => state.tours[id]);
  const preview = useToursStore((state) => state.previews[id]);
  const error = useToursStore((state) => state.errors[id]);
  const load = useToursStore((state) => state.load);

  useEffect(() => {
    if (fromApi) void load(id);
  }, [fromApi, id, load]);

  const retry = () => void load(id);

  // TODO: drop the sample tours once trips come from the bookings API.
  if (!fromApi) {
    const tour = findMockTour(id);
    return { tour, notFound: !tour, retry };
  }
  return {
    tour: loaded,
    preview,
    error: error?.notFound ? undefined : error?.message,
    notFound: error?.notFound ?? false,
    retry,
  };
};
