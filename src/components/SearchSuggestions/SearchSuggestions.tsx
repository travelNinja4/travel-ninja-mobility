/**
 * Typeahead results grouped into destinations and tours, as a floating dropdown on wide web or inline on phones
 *
 * The parent owns the query, the results and the keyboard-highlighted row, so
 * this component stays a pure view. Rows are indexed in reading order
 * (destinations first, then tours) to match the parent's ↑/↓ handling.
 *
 * - `dropdown`: floats under the search field and shows keyboard hints. Wide web.
 * - `inline`: sits in the page flow in place of the tour grid. Phones and
 *   native tablets, where a floating panel would fight the keyboard and where
 *   touches outside a parent's bounds aren't reliable.
 *
 * @example
 * ```tsx
 * import SearchSuggestions from "@/components/SearchSuggestions";
 *
 * <SearchSuggestions
 *   query={query}
 *   destinations={result.destinations}
 *   tours={result.tours}
 *   status={result.status}
 *   activeIndex={activeIndex}
 *   onSelectDestination={(name) => showDestination(name)}
 *   onSelectTour={(tour) => router.push(`/tours/${tour.id}`)}
 *   onSeeAll={submit}
 * />
 * ```
 */

import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { Pressable, type StyleProp, Text, View, type ViewStyle } from "react-native";

import { tokens } from "@/constants/tokens";
import { formatInr } from "@/utils/formatInr";
import type { TourSummary } from "@/utils/toursApi";
import { type DestinationSuggestion, highlightMatches } from "@/utils/tourSearch";
import type { SuggestionStatus } from "@/utils/useTourSuggestions";

import { DESTINATION_ICON_SIZE, STAR_SIZE, styles } from "./SearchSuggestions.styles";

export type SearchSuggestionsVariant = "dropdown" | "inline";

/**
 * Define the props available for the SearchSuggestions component.
 */
interface SearchSuggestionsProps {
  /** What was typed; used to bold the matching words. */
  query: string;
  destinations: readonly DestinationSuggestion[];
  tours: readonly TourSummary[];
  /** While loading, any results given are for a shorter or longer version of the query. */
  status?: SuggestionStatus;
  /** Keyboard-highlighted row, counting destinations then tours. -1 for none. */
  activeIndex?: number;
  /** Mouse hover moves the highlight too, so keyboard and pointer never disagree. */
  onActiveIndexChange?: (index: number) => void;
  onSelectDestination: (name: string) => void;
  onSelectTour: (tour: TourSummary) => void;
  onSeeAll: () => void;
  variant?: SearchSuggestionsVariant;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

function Highlighted({ text, query, style }: { text: string; query: string; style: object }) {
  return (
    <Text style={style} numberOfLines={1}>
      {highlightMatches(text, query).map((segment, i) =>
        segment.match ? (
          <Text key={i} style={styles.match}>
            {segment.text}
          </Text>
        ) : (
          segment.text
        ),
      )}
    </Text>
  );
}

export default function SearchSuggestions({
  query,
  destinations,
  tours,
  status = "ready",
  activeIndex = -1,
  onActiveIndexChange,
  onSelectDestination,
  onSelectTour,
  onSeeAll,
  variant = "inline",
  style,
  testID = "SearchSuggestionsTest",
}: SearchSuggestionsProps) {
  const trimmed = query.trim();
  const isDropdown = variant === "dropdown";
  const isEmpty = destinations.length === 0 && tours.length === 0;

  // Hover is reported through onActiveIndexChange, so activeIndex covers it.
  const rowStyle =
    (index: number) =>
    ({ pressed }: { pressed: boolean }) => [
      styles.row,
      (pressed || index === activeIndex) && styles.rowActive,
    ];

  return (
    <View
      style={[styles.panel, isDropdown ? styles.dropdown : styles.inline, style]}
      accessibilityLiveRegion="polite"
      testID={testID}
    >
      {isEmpty ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>
            {status === "loading"
              ? "Searching…"
              : status === "error"
                ? "Couldn't load suggestions"
                : `No matches for “${trimmed}”`}
          </Text>
          {status === "loading" ? null : (
            <Text style={styles.emptyHint}>
              {status === "error"
                ? "Check your connection, or submit the search to try again."
                : "Try a city, state, agency or kind of trip."}
            </Text>
          )}
        </View>
      ) : null}

      {destinations.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel} accessibilityRole="header">
            Destinations
          </Text>
          {destinations.map((destination, index) => (
            <Pressable
              key={destination.name}
              onPress={() => onSelectDestination(destination.name)}
              onHoverIn={() => onActiveIndexChange?.(index)}
              accessibilityRole="button"
              accessibilityLabel={`${destination.name}, ${plural(destination.tourCount, "tour")}`}
              accessibilityState={{ selected: index === activeIndex }}
              style={rowStyle(index)}
              testID={`${testID}-destination-${index}`}
            >
              <View style={styles.destinationIcon}>
                <SymbolView
                  name={{ ios: "mappin.and.ellipse", android: "location_on", web: "location_on" }}
                  size={DESTINATION_ICON_SIZE}
                  tintColor={tokens["color-brand"]}
                  accessible={false}
                />
              </View>
              <View style={styles.rowText}>
                <Highlighted text={destination.name} query={query} style={styles.rowTitle} />
                <Text style={styles.rowMeta}>{plural(destination.tourCount, "tour")}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}

      {tours.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel} accessibilityRole="header">
            Tours
          </Text>
          {tours.map((tour, i) => {
            const index = destinations.length + i;
            const price = formatInr(tour.price);
            const days = plural(tour.durationDays, "day");
            return (
              <Pressable
                key={tour.id}
                onPress={() => onSelectTour(tour)}
                onHoverIn={() => onActiveIndexChange?.(index)}
                accessibilityRole="button"
                accessibilityLabel={`${tour.title}, ${tour.destination}, ${days}, ${price} per person, rated ${tour.rating}`}
                accessibilityHint="Opens the tour details"
                accessibilityState={{ selected: index === activeIndex }}
                style={rowStyle(index)}
                testID={`${testID}-tour-${tour.id}`}
              >
                <Image
                  source={tour.image}
                  style={styles.thumb}
                  contentFit="cover"
                  transition={150}
                  recyclingKey={tour.id}
                  accessible={false}
                />
                <View style={styles.rowText}>
                  <Highlighted text={tour.title} query={query} style={styles.rowTitle} />
                  <Text style={styles.rowMeta} numberOfLines={1}>
                    {[tour.destination, days, tour.agency].filter(Boolean).join(" · ")}
                  </Text>
                </View>
                <View style={styles.rowEnd}>
                  <Text style={styles.price}>{price}</Text>
                  <View style={styles.rating}>
                    <SymbolView
                      name={{ ios: "star.fill", android: "star", web: "star" }}
                      size={STAR_SIZE}
                      tintColor={tokens["color-text-secondary"]}
                      accessible={false}
                    />
                    <Text style={styles.rowMeta}>
                      {[tour.rating.toFixed(1), tour.category].filter(Boolean).join(" · ")}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {!isEmpty ? (
        <View style={styles.footer}>
          <Pressable
            onPress={onSeeAll}
            accessibilityRole="button"
            hitSlop={8}
            style={({ pressed }) => pressed && styles.pressed}
            testID={`${testID}-see-all`}
          >
            <Text style={styles.seeAll}>See all results for “{trimmed}” →</Text>
          </Pressable>
          {isDropdown ? (
            <Text style={styles.hints} accessible={false}>
              ↑↓ to move · Enter to open · Esc to close
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
