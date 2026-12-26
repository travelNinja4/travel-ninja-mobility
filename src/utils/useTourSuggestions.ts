/**
 * Search suggestions as the user types, without a request per keystroke
 *
 * - Debounced: asks only once typing pauses for DEBOUNCE_MS.
 * - Cancelled: typing on aborts the request for the older text.
 * - Remembered: text searched a moment ago, e.g. after a backspace, is answered at once.
 *
 * While the next answer loads, the last one stays up if it is for the same word
 * being typed ("go" → "goa"), so the list doesn't blink on every letter.
 */

import { useEffect, useState } from "react";

import { fetchTourSuggestions, type TourSuggestions } from "@/utils/toursApi";

export const DEBOUNCE_MS = 300;
const FRESH_MS = 60_000;
const MAX_REMEMBERED = 30;
const NONE: TourSuggestions = { destinations: [], tours: [] };

export type SuggestionStatus = "loading" | "ready" | "error";

type Answers = ReadonlyMap<string, { result: TourSuggestions; at: number }>;

const remember = (answers: Answers, text: string, result: TourSuggestions): Answers => {
  const next = new Map(answers);
  // Re-added at the end, so the first entry is always the oldest.
  next.delete(text);
  next.set(text, { result, at: Date.now() });
  if (next.size > MAX_REMEMBERED) next.delete([...next.keys()][0]);
  return next;
};

/** @param query Text to suggest for. Pass "" while the suggestions are closed. */
export const useTourSuggestions = (
  query: string,
): TourSuggestions & { status: SuggestionStatus } => {
  // The API ignores case, so "Goa" and "goa" share an answer.
  const text = query.trim().toLowerCase();
  const [answers, setAnswers] = useState<Answers>(() => new Map());
  const [latest, setLatest] = useState("");
  const [failed, setFailed] = useState("");

  useEffect(() => {
    if (!text) return;
    const known = answers.get(text);
    if (known && Date.now() - known.at < FRESH_MS) return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setFailed("");
      fetchTourSuggestions(text, controller.signal).then(
        (result) => {
          if (controller.signal.aborted) return;
          setAnswers((current) => remember(current, text, result));
          setLatest(text);
        },
        () => {
          if (!controller.signal.aborted) setFailed(text);
        },
      );
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text, answers]);

  const answer = answers.get(text);
  if (answer) return { ...answer.result, status: "ready" };
  if (failed === text) return { ...NONE, status: "error" };
  const sameWord = !!latest && (text.startsWith(latest) || latest.startsWith(text));
  return { ...((sameWord && answers.get(latest)?.result) || NONE), status: "loading" };
};
