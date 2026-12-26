/**
 * Column count and card width for a responsive card grid at a given window width
 *
 * Phones get a single column. Wider windows fit as many columns as cards of at
 * least `minCardWidth` allow (up to `maxColumns`), so tablets, split screens
 * and browsers fill the space. The grid is capped at `maxWidth` so cards don't
 * stretch into long empty strips on large monitors.
 */

import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";

export interface GridOptions {
  /** Narrowest a card may get before the grid drops a column. */
  minCardWidth?: number;
  maxColumns?: number;
  maxWidth?: number;
}

export const GRID_DEFAULTS = {
  minCardWidth: 360,
  maxColumns: 3,
  maxWidth: 1200,
} as const satisfies Required<GridOptions>;

export const getGridMetrics = (windowWidth: number, options: GridOptions = {}) => {
  const { minCardWidth, maxColumns, maxWidth } = { ...GRID_DEFAULTS, ...options };
  const isPhone = windowWidth < layout.tabletMinWidth;
  const paddingHorizontal = isPhone ? tokens["space-5"] : tokens["space-6"];
  const gap = isPhone ? tokens["space-3"] : tokens["space-4"];
  const contentWidth = Math.min(windowWidth, maxWidth) - paddingHorizontal * 2;
  const columns = Math.max(
    1,
    Math.min(maxColumns, Math.floor((contentWidth + gap) / (minCardWidth + gap))),
  );
  // Explicit width (not flex: 1) so a short last row keeps the same card size.
  const cardWidth = (contentWidth - gap * (columns - 1)) / columns;
  return { columns, cardWidth, gap, paddingHorizontal, maxWidth };
};
