/**
 * Full tour details by id, fetched once and shared by the detail, booking and saved screens
 *
 * In memory only: prices and seats change, so a new launch starts fresh.
 */

import { create } from "zustand";

import { ApiError } from "@/utils/apiClient";
import { errorMessage } from "@/utils/errorMessage";
import { fetchTour } from "@/utils/toursApi";

import type { ToursState } from "./types";

/** Long enough to go through booking on one request, short enough to notice price changes. */
const FRESH_MS = 5 * 60_000;

const initialState = {
  tours: {},
  previews: {},
  errors: {},
} satisfies Partial<ToursState>;

const inFlight = new Map<string, Promise<void>>();
const loadedAt = new Map<string, number>();

const without = <T>(record: Record<string, T>, id: string): Record<string, T> => {
  const { [id]: _removed, ...rest } = record;
  return rest;
};

// 422 is an id the API can't even read, e.g. from a mistyped link.
const isNotFound = (error: unknown) =>
  error instanceof ApiError && (error.status === 404 || error.status === 422);

export const useToursStore = create<ToursState>((set, get) => ({
  ...initialState,

  load: (id) => {
    const running = inFlight.get(id);
    if (running) return running;
    const age = Date.now() - (loadedAt.get(id) ?? 0);
    if (get().tours[id] && age < FRESH_MS) return Promise.resolve();

    if (get().errors[id]) set(({ errors }) => ({ errors: without(errors, id) }));

    const request: Promise<void> = fetchTour(id).then(
      (tour) => {
        if (inFlight.get(id) !== request) return;
        inFlight.delete(id);
        loadedAt.set(id, Date.now());
        set(({ tours }) => ({ tours: { ...tours, [id]: tour } }));
      },
      (error: unknown) => {
        if (inFlight.get(id) !== request) return;
        inFlight.delete(id);
        const notFound = isNotFound(error);
        set(({ tours, previews, errors }) => ({
          errors: { ...errors, [id]: { message: errorMessage(error), notFound } },
          // A tour that is gone must not stay bookable from an old copy.
          ...(notFound && { tours: without(tours, id), previews: without(previews, id) }),
        }));
      },
    );
    inFlight.set(id, request);
    return request;
  },

  preload: (tour) => {
    set(({ previews }) => ({ previews: { ...previews, [tour.id]: tour } }));
    void get().load(tour.id);
  },

  setSeatsLeft: (id, seatsLeft) =>
    set(({ tours }) =>
      tours[id] ? { tours: { ...tours, [id]: { ...tours[id], seatsLeft } } } : {},
    ),

  reset: () => {
    inFlight.clear();
    loadedAt.clear();
    set(initialState);
  },
}));
