/**
 * Format an ISO start and end date as a compact range, e.g. 15–17 Jan 2027
 *
 * Repeats only what changes: "15–17 Jan 2027", "29 Jan – 2 Feb 2027",
 * "30 Dec 2026 – 2 Jan 2027". Parsed by hand for the same reasons as formatDate
 * (no UTC day shift, identical output on server and client).
 */

import { formatDate } from "@/utils/formatDate";

const parse = (isoDate: string) => {
  const [year, month, day] = isoDate.split("-").map(Number);
  return { year, month, day };
};

export const formatDateRange = (startIso: string, endIso: string): string => {
  const start = parse(startIso);
  const end = parse(endIso);
  const full = formatDate(endIso);

  if (!start.year || !start.month || !start.day || !end.year) {
    return `${formatDate(startIso)} – ${full}`;
  }
  if (startIso === endIso) return full;
  if (start.year !== end.year) return `${formatDate(startIso)} – ${full}`;
  if (start.month !== end.month) {
    // Drop the start year: "29 Jan – 2 Feb 2027".
    return `${formatDate(startIso).replace(` ${start.year}`, "")} – ${full}`;
  }
  return `${start.day}–${full}`;
};
