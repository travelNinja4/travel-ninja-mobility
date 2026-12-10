export interface FavoritesState {
  /**
   * Tour id → when it was saved (ms since epoch). A map rather than an array so
   * "is this tour saved?" is a constant-time lookup from every card, and the
   * timestamp lets the Saved screen list the most recent first.
   */
  savedAt: Record<string, number>;

  /** Saves the tour, or removes it if it's already saved. */
  toggleFavorite: (tourId: string) => void;
  removeFavorite: (tourId: string) => void;

  /** Restores the store to its initial state. */
  reset: () => void;
}
