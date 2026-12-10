/**
 * Format a rupee amount for display, e.g. 12500 becomes ₹12,500
 *
 * Uses Indian digit grouping (₹1,25,000), rounded to whole rupees. Done by hand
 * rather than with Intl so the output is identical on Hermes, every browser
 * and Jest.
 */

export const formatInr = (amount: number): string => {
  const rupees = Math.round(Math.abs(amount)).toString();
  const lastThree = rupees.slice(-3);
  const rest = rupees.slice(0, -3);
  const grouped = rest ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${lastThree}` : lastThree;
  return `${amount < 0 ? "-" : ""}₹${grouped}`;
};
