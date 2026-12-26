/**
 * Published tours from the TravelNinja API: the paged feed, full search results and search suggestions
 *
 */

import { authRequest } from "@/utils/authRequest";
import type { DestinationSuggestion } from "@/utils/tourSearch";

/** What a tour card shows. The full tour has these fields too. */
export interface TourSummary {
  id: string;
  title: string;
  /** "Place, State". */
  destination: string;
  category: string | null;
  agency: string | null;
  /** Cover photo URL. */
  image: string | null;
  durationDays: number;
  /** Rupees per person. */
  price: number;
  /** TODO: the API sends made-up ratings until reviews exist. */
  rating: number;
}

export interface ItineraryDay {
  /** Counted from the list order when missing. */
  day?: number;
  title: string | null;
  location: string | null;
  description: string | null;
}

/** Everything the detail and booking screens show. */
export interface Tour extends TourSummary {
  description: string | null;
  guideName: string | null;
  /** Large photos, cover first. No repeats. */
  gallery: string[];
  /** ISO dates, YYYY-MM-DD. */
  departureDate: string | null;
  returnDate: string | null;
  capacity: number;
  /** TODO: the API sends the capacity until it tracks bookings. */
  seatsLeft: number;
  /** In day order. */
  itinerary: ItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  cancellationPolicy: string | null;
  /** Missing until reviews exist. */
  reviewCount?: number;
}

/** Only a tour with dates can be booked. */
export type BookableTour = Tour & { departureDate: string; returnDate: string };

export const isBookable = (tour: Tour): tour is BookableTour =>
  tour.departureDate !== null && tour.returnDate !== null;

interface TourListItem {
  id: number;
  title: string;
  agencyName: string | null;
  pricePerPerson: number;
  rating: number;
  destination: string;
  durationDays: number;
  category: string | null;
  coverImageUrl: string | null;
}

/** Fields the API may leave out are optional. */
interface TourDetailItem extends Omit<TourListItem, "agencyName" | "category" | "coverImageUrl"> {
  agencyName?: string | null;
  category?: string | null;
  coverImageUrl?: string | null;
  description?: string | null;
  guide?: string | null;
  departureDate?: string | null;
  returnDate?: string | null;
  maxSeats: number;
  seatsLeft: number;
  inclusions?: string[];
  exclusions?: string[];
  cancellation?: string | null;
  itinerary?: {
    day: number;
    title?: string | null;
    location?: string | null;
    description?: string | null;
  }[];
  /** Cover first, then the gallery in order. */
  images?: { url: string }[];
}

export interface TourSuggestions {
  destinations: DestinationSuggestion[];
  tours: TourSummary[];
}

/** Longest search text the API accepts. */
const MAX_QUERY_LENGTH = 100;
const SUGGESTIONS_PER_LIST = 5;

const toSummary = (item: TourListItem): TourSummary => ({
  id: String(item.id),
  title: item.title,
  destination: item.destination,
  category: item.category,
  agency: item.agencyName,
  image: item.coverImageUrl,
  durationDays: item.durationDays,
  price: item.pricePerPerson,
  rating: item.rating,
});

const queryParam = (query: string) => encodeURIComponent(query.trim().slice(0, MAX_QUERY_LENGTH));

/** One page: newest first, or best matches first when there is a query. */
export const fetchTours = async ({
  query = "",
  limit,
  offset,
}: {
  query?: string;
  limit: number;
  offset: number;
}): Promise<TourSummary[]> => {
  const search = query.trim() ? `&q=${queryParam(query)}` : "";
  const items = await authRequest<TourListItem[]>(
    `/app/v1/tours?limit=${limit}&offset=${offset}${search}`,
  );
  return items.map(toSummary);
};

/** One published tour. Rejects with a 404 once it has departed or been withdrawn. */
export const fetchTour = async (id: string): Promise<Tour> => {
  const item = await authRequest<TourDetailItem>(`/app/v1/tours/${encodeURIComponent(id)}`);
  const cover = item.coverImageUrl ?? null;
  const photos = [cover, ...(item.images ?? []).map((image) => image.url)];
  return {
    ...toSummary({
      ...item,
      agencyName: item.agencyName ?? null,
      category: item.category ?? null,
      coverImageUrl: cover,
    }),
    description: item.description ?? null,
    guideName: item.guide ?? null,
    // The cover is listed among the images too.
    gallery: [...new Set(photos.filter((url): url is string => !!url))],
    departureDate: item.departureDate ?? null,
    returnDate: item.returnDate ?? null,
    capacity: item.maxSeats,
    seatsLeft: item.seatsLeft,
    itinerary: (item.itinerary ?? [])
      .map(({ day, title = null, location = null, description = null }) => ({
        day,
        title,
        location,
        description,
      }))
      .sort((a, b) => a.day - b.day),
    inclusions: item.inclusions ?? [],
    exclusions: item.exclusions ?? [],
    cancellationPolicy: item.cancellation ?? null,
  };
};

/** The few best destinations and tours for a partly typed query. */
export const fetchTourSuggestions = async (
  query: string,
  signal?: AbortSignal,
): Promise<TourSuggestions> => {
  const { destinations, tours } = await authRequest<{
    destinations: DestinationSuggestion[];
    tours: TourListItem[];
  }>(`/app/v1/search?q=${queryParam(query)}&limit=${SUGGESTIONS_PER_LIST}`, { signal });
  return { destinations, tours: tours.map(toSummary) };
};
