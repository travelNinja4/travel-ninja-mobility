/**
 * One booking for a screen: what is already known at once, then the full details from the API
 *
 * The list leaves out travelers and payment method, and a link or a web refresh
 * starts with nothing, so the details are fetched every time the screen opens.
 */

import { useCallback, useEffect, useRef, useState } from "react";

import { type Booking, useTripsStore } from "@/store/trips";
import { ApiError } from "@/utils/apiClient";
import { fetchBooking } from "@/utils/bookingsApi";
import { errorMessage } from "@/utils/errorMessage";

export interface BookingResult {
  booking?: Booking;
  /** Message of the last failed load, ready to show. */
  error?: string;
  /** No such booking on this account, so retrying won't help. */
  notFound: boolean;
  /** True only for a refresh the user asked for, not the one on opening. */
  refreshing: boolean;
  refresh: () => Promise<void>;
}

// 422 is an id the API can't even read, e.g. from a mistyped link.
const isNotFound = (error: unknown) =>
  error instanceof ApiError && (error.status === 404 || error.status === 422);

export const useBooking = (id: string): BookingResult => {
  const booking = useTripsStore((state) => state.bookings.find((b) => String(b.id) === id));
  const saveBooking = useTripsStore((state) => state.saveBooking);
  const [failure, setFailure] = useState<{ message: string; notFound: boolean }>();
  const [refreshing, setRefreshing] = useState(false);
  const request = useRef<AbortController>(null);

  const load = useCallback((): Promise<void> => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    return fetchBooking(id, controller.signal).then(
      (loaded) => {
        if (controller.signal.aborted) return;
        saveBooking(loaded);
        setFailure(undefined);
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setFailure({ message: errorMessage(error), notFound: isNotFound(error) });
      },
    );
  }, [id, saveBooking]);

  useEffect(() => {
    void load();
    return () => request.current?.abort();
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  return {
    booking,
    error: failure?.message,
    notFound: failure?.notFound ?? false,
    refreshing,
    refresh,
  };
};
