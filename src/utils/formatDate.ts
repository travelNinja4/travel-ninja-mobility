/**
 * Format an ISO date (YYYY-MM-DD) for display, e.g. 2027-01-15 becomes 15 Jan 2027
 *
 * Parsed by hand rather than with `new Date()` + Intl: a bare ISO date is
 * read as UTC midnight, which shows as the previous day west of UTC, and the
 * server render and browser could disagree on locale.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const formatDate = (isoDate: string): string => {
  const [year, month, day] = isoDate.split("-").map(Number);
  const monthName = MONTHS[month - 1];
  if (!year || !monthName || !day) return isoDate;
  return `${day} ${monthName} ${year}`;
};
