/**
 * Search index over tours with ranked, word-prefix matching, destination suggestions and match highlighting
 *
 * Built for typeahead: the expensive part (lowercasing, stripping accents and
 * punctuation, splitting into words) happens once in `buildTourSearchIndex`,
 * so each keystroke only compares short pre-split word lists.
 *
 * Matching is by word prefix, and every word of the query must match
 * somewhere: "goa bea" finds "Goa Beach Hopper", "hop" finds it too, but "oa"
 * doesn't. Title hits outrank destination hits, which outrank the rest
 * (category, agency, guide, itinerary stops), with rating breaking ties.
 */

import type { Tour } from "@/constants/mockTours";

interface IndexedTour {
  tour: Tour;
  title: string[];
  destination: string[];
  /** Category, agency, guide and itinerary locations. */
  other: string[];
}

export interface DestinationSuggestion {
  /** "Place, State", exactly as on the tours. */
  name: string;
  tourCount: number;
}

interface IndexedDestination extends DestinationSuggestion {
  words: string[];
}

export interface TourSearchIndex {
  tours: IndexedTour[];
  destinations: IndexedDestination[];
}

export interface TourSearchResult {
  destinations: DestinationSuggestion[];
  tours: Tour[];
  /** Every matching tour, before `tourLimit` is applied. */
  totalTours: number;
}

export interface TourSearchOptions {
  /** Most tours to return; all by default. */
  tourLimit?: number;
  /** Most destinations to return; all by default. */
  destinationLimit?: number;
}

/** Highlighted and plain runs of a label, in order. Joined, they spell the original text. */
export interface TextSegment {
  text: string;
  match: boolean;
}

const COMBINING_MARKS = /[̀-ͯ]/g;
const NON_WORD = /[^a-z0-9]+/g;
const WORD = /[A-Za-z0-9À-ɏ]+/g;

// Hermes may ship without String.prototype.normalize; accents just won't fold there.
const fold = (text: string): string =>
  (typeof text.normalize === "function" ? text.normalize("NFD") : text)
    .replace(COMBINING_MARKS, "")
    .toLowerCase();

/** Lowercase, accent-free words: "D'Souza, Goa" → ["d", "souza", "goa"]. */
export const tokenize = (text: string): string[] =>
  fold(text).replace(NON_WORD, " ").trim().split(" ").filter(Boolean);

/** Builds once per tour list; reuse it for every keystroke. */
export const buildTourSearchIndex = (tours: readonly Tour[]): TourSearchIndex => {
  const destinationCounts = new Map<string, number>();
  const indexed = tours.map((tour) => {
    destinationCounts.set(tour.destination, (destinationCounts.get(tour.destination) ?? 0) + 1);
    return {
      tour,
      title: tokenize(tour.title),
      destination: tokenize(tour.destination),
      other: tokenize(
        [
          tour.category,
          tour.agency,
          tour.guideName,
          ...tour.itinerary.map((day) => day.location),
        ].join(" "),
      ),
    };
  });

  const destinations = Array.from(destinationCounts, ([name, tourCount]) => ({
    name,
    tourCount,
    words: tokenize(name),
  }));

  return { tours: indexed, destinations };
};

const hasPrefix = (words: readonly string[], token: string) =>
  words.some((word) => word.startsWith(token));

const FIELD_WEIGHT = { title: 3, destination: 2, other: 1 } as const;

/** 0 means "no match"; higher is a better match. */
const scoreTour = (entry: IndexedTour, tokens: readonly string[]): number => {
  let score = 0;
  for (const token of tokens) {
    const weight = hasPrefix(entry.title, token)
      ? FIELD_WEIGHT.title
      : hasPrefix(entry.destination, token)
        ? FIELD_WEIGHT.destination
        : hasPrefix(entry.other, token)
          ? FIELD_WEIGHT.other
          : 0;
    if (weight === 0) return 0;
    score += weight;
  }
  // "goa" should put "Goa Beach Hopper" above a tour that merely mentions Goa.
  if (entry.title[0]?.startsWith(tokens[0])) score += FIELD_WEIGHT.title;
  return score;
};

export const searchTours = (
  index: TourSearchIndex,
  query: string,
  { tourLimit = Infinity, destinationLimit = Infinity }: TourSearchOptions = {},
): TourSearchResult => {
  const tokens = tokenize(query);
  if (tokens.length === 0) return { destinations: [], tours: [], totalTours: 0 };

  const scored: { tour: Tour; score: number }[] = [];
  for (const entry of index.tours) {
    const score = scoreTour(entry, tokens);
    if (score > 0) scored.push({ tour: entry.tour, score });
  }
  scored.sort(
    (a, b) =>
      b.score - a.score || b.tour.rating - a.tour.rating || b.tour.reviewCount - a.tour.reviewCount,
  );

  const destinations = index.destinations
    .filter((destination) => tokens.every((token) => hasPrefix(destination.words, token)))
    .sort((a, b) => b.tourCount - a.tourCount || a.name.localeCompare(b.name))
    .slice(0, destinationLimit)
    .map(({ name, tourCount }) => ({ name, tourCount }));

  return {
    destinations,
    tours: scored.slice(0, tourLimit).map((item) => item.tour),
    totalTours: scored.length,
  };
};

/**
 * Splits `text` so the part of each word that the query matched can be bolded:
 * "Goa Beach Hopper" with "goa" → [{ "Goa", match }, { " Beach Hopper" }].
 */
export const highlightMatches = (text: string, query: string): TextSegment[] => {
  // Longest first, so "goa" wins over "g" when both are typed.
  const tokens = tokenize(query).sort((a, b) => b.length - a.length);
  if (tokens.length === 0) return [{ text, match: false }];

  const segments: TextSegment[] = [];
  let cursor = 0;
  const push = (part: string, match: boolean) => {
    if (!part) return;
    const last = segments[segments.length - 1];
    if (last && last.match === match) last.text += part;
    else segments.push({ text: part, match });
  };

  for (const found of text.matchAll(WORD)) {
    const start = found.index;
    const folded = fold(found[0]);
    const token = tokens.find((t) => folded.startsWith(t));
    if (!token) continue;
    push(text.slice(cursor, start), false);
    push(text.slice(start, start + token.length), true);
    cursor = start + token.length;
  }
  push(text.slice(cursor), false);
  return segments;
};
