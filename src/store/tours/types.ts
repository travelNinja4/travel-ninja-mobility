import type { Tour, TourSummary } from "@/utils/toursApi";

export interface TourLoadError {
  /** Ready to show. */
  message: string;
  /** The tour doesn't exist or can't be booked any more, so retrying won't help. */
  notFound: boolean;
}

/** Everything is keyed by tour id. */
export interface ToursState {
  tours: Record<string, Tour>;
  /** What the tapped card already showed, for the detail screen to open with. */
  previews: Record<string, TourSummary>;
  errors: Record<string, TourLoadError>;

  /**
   * Fetches a tour unless a recent copy is here or on its way. An older copy
   * stays on screen meanwhile. Never rejects; see `errors`.
   */
  load: (id: string) => Promise<void>;
  /** Call when a card is tapped: remembers it and starts loading before the screen opens. */
  preload: (tour: TourSummary) => void;
  /** Corrects a loaded tour's free seats when the server reports a newer count. */
  setSeatsLeft: (id: string, seatsLeft: number) => void;

  /** Restores the store to its initial state. */
  reset: () => void;
}
