/**
 * Explore tab: greeting header with actions, tour search with live suggestions, and a responsive grid of tour cards
 *
 * Phones get the design's single column with the brand row on top. Wider
 * windows fill the space with a grid: the column count comes from how many
 * cards of at least MIN_CARD_WIDTH fit, so it adapts to tablets, split
 * screens and any browser size rather than fixed device breakpoints.
 *
 * Search has two stages:
 * - Typing shows suggestions (top destinations and tours). On wide web they
 *   float under the field (a click outside closes them), with ↑/↓, Enter and Esc. On
 *   phones and native tablets they replace the grid in the page flow, where
 *   the keyboard can't cover them.
 * - Submitting (Search, Enter, "See all results") or picking a destination
 *   filters the grid itself. Clearing the field brings the featured tours back.
 *
 * Tours come from the API a page at a time as the list scrolls. Search results are
 * a second list, so clearing a search returns to the featured tours instantly, with
 * every page already loaded.
 *
 * @example
 * ```tsx
 * // src/app/(tabs)/explore.tsx
 * import Explore from "@/components/Explore";
 *
 * export default function ExploreScreen() {
 *   return <Explore firstName="Sneha" onTourPress={openTour} />;
 * }
 * ```
 */

import { useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  Text,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import BrandLogo from "@/components/BrandLogo";
import Button from "@/components/Button";
import HeaderActions from "@/components/HeaderActions";
import SearchBar from "@/components/SearchBar";
import SearchSuggestions from "@/components/SearchSuggestions";
import TourCard from "@/components/TourCard";
import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { useFavoritesStore, useIsFavorite } from "@/store/favorites";
import type { TourSummary } from "@/utils/toursApi";
import { useTourFeed } from "@/utils/useTourFeed";
import { useTourSuggestions } from "@/utils/useTourSuggestions";
import { useWindowWidth } from "@/utils/useWindowWidth";

import { getGridMetrics, styles } from "./Explore.styles";

/** What the grid is currently filtered by. */
type AppliedSearch = { kind: "query"; value: string } | { kind: "destination"; value: string };

/**
 * Define the props available for the Explore component.
 */
interface ExploreProps {
  /** Shown in the greeting, e.g. "Hi, Sneha". */
  firstName?: string;
  onTourPress?: (tour: TourSummary) => void;
}

/**
 * Each cell subscribes to its own saved flag, so hearting one tour re-renders
 * one card instead of the whole grid.
 */
function SaveableTourCard({
  tour,
  onPress,
  width,
}: {
  tour: TourSummary;
  onPress?: (tour: TourSummary) => void;
  width: number;
}) {
  const isSaved = useIsFavorite(tour.id);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  return (
    <TourCard
      tour={tour}
      onPress={onPress}
      isSaved={isSaved}
      onToggleSave={() => toggleFavorite(tour.id)}
      style={{ width }}
      testID={`TourCard-${tour.id}`}
    />
  );
}

export default function Explore({ firstName, onTourPress }: ExploreProps) {
  const width = useWindowWidth();
  const insets = useSafeAreaInsets();
  // On wide windows the TabNavigator header already shows the brand and actions.
  const isWide = width >= layout.wideMinWidth;
  const { columns, cardWidth, gap, paddingHorizontal } = getGridMetrics(width);
  const greeting = firstName ? `Hi, ${firstName}` : undefined;
  // A floating panel needs a mouse/keyboard and reliable hit-testing outside its
  // parent, so it's web-only; everywhere else suggestions sit in the page.
  const variant = isWide && Platform.OS === "web" ? "dropdown" : "inline";

  const inputRef = useRef<TextInputInstance>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [applied, setApplied] = useState<AppliedSearch | null>(null);

  const featured = useTourFeed("");
  // A destination's full name is a search too: the API matches it against destinations.
  const searched = useTourFeed(applied ? applied.value : null);
  const feed = applied ? searched : featured;

  const showSuggestions = open && query.trim().length > 0;
  const suggestions = useTourSuggestions(showSuggestions ? query : "");
  const suggestionCount = suggestions.destinations.length + suggestions.tours.length;
  // A shorter list can arrive while a lower row is highlighted.
  const highlighted = activeIndex < suggestionCount ? activeIndex : -1;

  const close = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const selectDestination = (name: string) => {
    setQuery(name);
    setApplied({ kind: "destination", value: name });
    close();
    inputRef.current?.blur();
  };

  const selectTour = (tour: TourSummary) => {
    close();
    inputRef.current?.blur();
    onTourPress?.(tour);
  };

  const submit = () => {
    // Enter on a highlighted row opens that row, like any combobox.
    if (showSuggestions && highlighted >= 0) {
      const { destinations, tours: suggestedTours } = suggestions;
      if (highlighted < destinations.length) selectDestination(destinations[highlighted].name);
      else selectTour(suggestedTours[highlighted - destinations.length]);
      return;
    }
    const value = query.trim();
    setApplied(value ? { kind: "query", value } : null);
    close();
    inputRef.current?.blur();
  };

  const changeText = (text: string) => {
    setQuery(text);
    setOpen(true);
    setActiveIndex(-1);
    // Emptying the field by hand means "show me everything again".
    if (!text.trim()) setApplied(null);
  };

  const clear = () => {
    setQuery("");
    setApplied(null);
    setActiveIndex(-1);
  };

  // Hardware keyboards only (web, iPad keyboards). Enter goes through onSubmitEditing.
  const handleKeyPress = (event: TextInputKeyPressEvent) => {
    const { key } = event.nativeEvent;
    // Tab moves focus on, so the panel shouldn't linger.
    if (key === "Escape" || key === "Tab") {
      close();
      return;
    }
    if (!showSuggestions || suggestionCount === 0) return;
    if (key === "ArrowDown" || key === "ArrowUp") {
      // Stop the caret jumping to the start/end of the text.
      event.preventDefault();
      const step = key === "ArrowDown" ? 1 : -1;
      // -1 (nothing highlighted) sits between the last and first row.
      setActiveIndex((current) => {
        const next = current + step;
        if (next >= suggestionCount) return -1;
        if (next < -1) return suggestionCount - 1;
        return next;
      });
    }
  };

  const suggestionPanel = showSuggestions ? (
    <SearchSuggestions
      variant={variant}
      query={query}
      destinations={suggestions.destinations}
      tours={suggestions.tours}
      status={suggestions.status}
      activeIndex={highlighted}
      onActiveIndexChange={setActiveIndex}
      onSelectDestination={selectDestination}
      onSelectTour={selectTour}
      onSeeAll={() => {
        setActiveIndex(-1);
        setApplied({ kind: "query", value: query.trim() });
        close();
        inputRef.current?.blur();
      }}
    />
  ) : null;
  const inlineSuggestions = variant === "inline" && showSuggestions;

  const sectionTitle = !applied
    ? "Featured tours"
    : applied.kind === "destination"
      ? `Tours in ${applied.value}`
      : `Results for “${applied.value}”`;

  const header = (
    <View style={styles.header}>
      {isWide ? (
        <View style={styles.intro}>
          <Text style={styles.greeting} accessibilityRole="header">
            {greeting ?? "Explore"}
          </Text>
          <Text style={styles.lead}>Find curated tours from trusted agencies.</Text>
        </View>
      ) : (
        <View style={styles.brandRow}>
          <BrandLogo subtitle={greeting} />
          <HeaderActions />
        </View>
      )}

      {variant === "dropdown" && showSuggestions ? (
        <Pressable
          onPress={close}
          accessibilityLabel="Close suggestions"
          style={styles.scrim}
          testID="ExploreSearchScrim"
        />
      ) : null}

      <View style={[styles.search, isWide && styles.searchWide]}>
        <SearchBar
          ref={inputRef}
          value={query}
          onChangeText={changeText}
          onSubmit={submit}
          onClear={clear}
          onFocus={() => setOpen(true)}
          onKeyPress={handleKeyPress}
          showSubmitButton={isWide}
          expanded={showSuggestions}
          testID="ExploreSearch"
        />
        {variant === "dropdown" ? suggestionPanel : null}
      </View>

      {inlineSuggestions ? (
        suggestionPanel
      ) : (
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle} accessibilityRole="header" numberOfLines={1}>
            {sectionTitle}
          </Text>
          {applied ? (
            <View style={styles.sectionEnd}>
              {feed.tours.length > 0 ? (
                <Text style={styles.resultCount}>
                  {/* The API gives no total, only whether more may follow. */}
                  {feed.tours.length}
                  {feed.hasMore ? "+" : ""} {feed.tours.length === 1 ? "tour" : "tours"}
                </Text>
              ) : null}
              <Pressable
                onPress={clear}
                accessibilityRole="button"
                accessibilityLabel="Clear search results"
                hitSlop={8}
                testID="ExploreClearResults"
              >
                <Text style={styles.clearResults}>Clear</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );

  const failure = feed.error ? (
    <View style={styles.failure} role="alert" accessibilityLiveRegion="polite">
      <Text style={styles.empty}>{feed.error}</Text>
      <Button variant="secondary" label="Try again" onPress={feed.retry} testID="ExploreRetry" />
    </View>
  ) : null;

  const spinner = (label: string) => (
    <ActivityIndicator
      color={tokens["color-brand"]}
      style={styles.spinner}
      accessibilityLabel={label}
      testID="ExploreLoading"
    />
  );

  return (
    <FlatList
      // numColumns can't change on a mounted FlatList; remount when the grid reflows.
      key={columns}
      // Phones swap the grid for the suggestion list while typing.
      data={inlineSuggestions ? [] : feed.tours}
      keyExtractor={(tour) => tour.id}
      numColumns={columns}
      renderItem={({ item }) => (
        <SaveableTourCard tour={item} onPress={onTourPress} width={cardWidth} />
      )}
      ListHeaderComponent={header}
      // Lifts the header (and the dropdown hanging off it) above the cards.
      ListHeaderComponentStyle={styles.headerLayer}
      ListEmptyComponent={
        inlineSuggestions
          ? undefined
          : (failure ??
            (feed.pending ? (
              spinner("Loading tours")
            ) : (
              <Text style={styles.empty}>
                {applied
                  ? "No tours match your search. Try a different place or agency."
                  : "No featured tours right now."}
              </Text>
            )))
      }
      ListFooterComponent={
        inlineSuggestions || feed.tours.length === 0
          ? undefined
          : (failure ?? (feed.pending === "more" ? spinner("Loading more tours") : undefined))
      }
      onEndReached={inlineSuggestions ? undefined : feed.loadMore}
      // A screen early, so the next page is usually there before the user is.
      onEndReachedThreshold={1}
      refreshControl={
        <RefreshControl
          refreshing={feed.pending === "refresh"}
          onRefresh={feed.refresh}
          tintColor={tokens["color-brand"]}
          colors={[tokens["color-brand"]]}
        />
      }
      columnWrapperStyle={columns > 1 ? { gap } : undefined}
      contentContainerStyle={[
        styles.content,
        {
          gap,
          paddingHorizontal,
          paddingTop: isWide ? tokens["space-7"] : insets.top + tokens["space-3"],
        },
      ]}
      style={styles.list}
      // Taps on suggestions must land while the keyboard is up.
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
      testID="ExploreTest"
    />
  );
}
