/**
 * Main tab routes, labels and icons, plus the breakpoint where the bottom tab bar becomes a top header
 *
 */

import type { Href } from "expo-router";
import type { SymbolViewProps } from "expo-symbols";

type SymbolName = SymbolViewProps["name"];

export interface TabRoute {
  /** Route file name inside src/app/(tabs)/. */
  name: string;
  href: Href;
  label: string;
  /** SF Symbol on iOS, Material Symbol on Android and web. */
  icon: SymbolName;
  /** Shown while the tab is focused; iOS swaps to the filled glyph, Material has no fill variant. */
  activeIcon: SymbolName;
}

// Explore, Trips and Profile for now. Search and Inbox from the design join here when built.
export const tabRoutes: readonly TabRoute[] = [
  {
    name: "explore",
    href: "/explore",
    label: "Explore",
    icon: { ios: "house", android: "home", web: "home" },
    activeIcon: { ios: "house.fill", android: "home", web: "home" },
  },
  {
    name: "trips",
    href: "/trips",
    label: "Trips",
    icon: { ios: "ticket", android: "confirmation_number", web: "confirmation_number" },
    activeIcon: { ios: "ticket.fill", android: "confirmation_number", web: "confirmation_number" },
  },
  {
    name: "profile",
    href: "/profile",
    label: "Profile",
    icon: { ios: "person", android: "person", web: "person" },
    activeIcon: { ios: "person.fill", android: "person", web: "person" },
  },
];

export const layout = {
  /** Tablets and up: two-column grids and side-by-side sections. */
  tabletMinWidth: 768,
  /**
   * At or above this window width the bottom tab bar is replaced by a top header.
   * Phones, portrait tablets and narrow browser windows stay below it.
   */
  wideMinWidth: 1024,
  /** Content column on tablet and web, matching the centred column in the design. */
  contentMaxWidth: 680,
} as const;
