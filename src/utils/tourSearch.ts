/**
 * Match highlighting for tour search suggestions
 *
 * The API does the matching: the typed text, anywhere in a field, ignoring case.
 * This marks the same text in a label to bold.
 */

export interface DestinationSuggestion {
  /** "Place, State", exactly as on the tours. */
  name: string;
  tourCount: number;
}

/** Highlighted and plain runs of a label, in order. Joined, they spell the original text. */
export interface TextSegment {
  text: string;
  match: boolean;
}

const REGEX_SYMBOLS = /[.*+?^${}()|[\]\\]/g;

/** "Goa Beach Hopper" with "each" → [{ "Goa B" }, { "each", match }, { " Hopper" }]. */
export const highlightMatches = (text: string, query: string): TextSegment[] => {
  const typed = query.trim();
  if (!typed) return [{ text, match: false }];
  // Splitting on a captured group keeps the matches, at every odd position.
  return text
    .split(new RegExp(`(${typed.replace(REGEX_SYMBOLS, "\\$&")})`, "gi"))
    .map((part, i) => ({ text: part, match: i % 2 === 1 }))
    .filter((segment) => segment.text);
};
