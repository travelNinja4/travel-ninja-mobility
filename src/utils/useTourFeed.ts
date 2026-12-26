/**
 * Endless-scroll tour list: loads pages as needed, with refresh and retry
 *
 * The API gives no total, so a page shorter than PAGE_SIZE marks the end.
 *
 * @example
 * ```tsx
 * const feed = useTourFeed(""); // all tours; pass text to search, null to stay idle
 * <FlatList data={feed.tours} onEndReached={feed.loadMore} />
 * ```
 */

import { useCallback, useEffect, useRef, useState } from "react";

import { errorMessage } from "@/utils/errorMessage";
import { fetchTours, type TourSummary } from "@/utils/toursApi";

/** Fills whole rows at 1, 2, 3 and 4 columns. The API allows up to 50. */
export const PAGE_SIZE = 24;

type LoadKind = "first" | "more" | "refresh";

interface FeedState {
  /** The query these tours answer. */
  query: string | null;
  tours: TourSummary[];
  /** Items received so far, which can exceed `tours` when a page overlaps the last one. */
  offset: number;
  hasMore: boolean;
  pending: LoadKind | null;
  /** What `retry` repeats. */
  failed: LoadKind | null;
  /** Message of the last failed request, ready to show. */
  error: string | null;
}

export interface TourFeed extends Pick<FeedState, "tours" | "hasMore" | "pending" | "error"> {
  /** Safe to call on every scroll event. Waits for `retry` after an error. */
  loadMore: () => void;
  refresh: () => void;
  /** Repeats the request that failed. */
  retry: () => void;
}

const startOf = (query: string | null): FeedState => ({
  query,
  tours: [],
  offset: 0,
  hasMore: false,
  pending: query === null ? null : "first",
  failed: null,
  error: null,
});

/** A tour published while scrolling pushes the list down, so a page can repeat its predecessor's end. */
const appendNew = (tours: TourSummary[], page: TourSummary[]): TourSummary[] => {
  const known = new Set(tours.map((tour) => tour.id));
  return [...tours, ...page.filter((tour) => !known.has(tour.id))];
};

export const useTourFeed = (query: string | null): TourFeed => {
  const [saved, setFeed] = useState(() => startOf(query));
  // Tours of the previous query never show under the new one.
  const feed = saved.query === query ? saved : startOf(query);
  const latestRequest = useRef(0);
  const loadingMore = useRef(false);

  const request = useCallback(async (forQuery: string, kind: LoadKind, offset: number) => {
    // Only the newest request may write, so a slow old answer can't replace a newer one.
    const id = ++latestRequest.current;
    loadingMore.current = kind === "more";
    let update: (current: FeedState) => FeedState;
    try {
      const page = await fetchTours({ query: forQuery, limit: PAGE_SIZE, offset });
      update = (current) => ({
        query: forQuery,
        tours: kind === "more" ? appendNew(current.tours, page) : page,
        offset: offset + page.length,
        hasMore: page.length === PAGE_SIZE,
        pending: null,
        failed: null,
        error: null,
      });
    } catch (error) {
      update = (current) => ({
        ...(current.query === forQuery ? current : startOf(forQuery)),
        pending: null,
        failed: kind,
        error: errorMessage(error),
      });
    }
    if (id !== latestRequest.current) return;
    loadingMore.current = false;
    setFeed(update);
  }, []);

  useEffect(() => {
    if (query === null) return;
    void request(query, "first", 0);
    return () => {
      latestRequest.current += 1;
    };
  }, [query, request]);

  const start = (kind: LoadKind) => {
    if (query === null) return;
    setFeed({ ...feed, pending: kind, failed: null, error: null });
    void request(query, kind, kind === "more" ? feed.offset : 0);
  };

  return {
    tours: feed.tours,
    hasMore: feed.hasMore,
    pending: feed.pending,
    error: feed.error,
    loadMore: () => {
      // The ref covers repeat scroll events that arrive before the next render.
      if (feed.pending || feed.error || !feed.hasMore || loadingMore.current) return;
      start("more");
    },
    refresh: () => start("refresh"),
    retry: () => start(feed.failed ?? "first"),
  };
};
