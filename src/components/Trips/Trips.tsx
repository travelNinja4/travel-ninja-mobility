/**
 * My trips screen: bookings filtered by upcoming, past and cancelled, responsive grid with empty states
 *
 * The title and filter chips stay fixed above the list, so the filter is
 * always one tap away however far the traveler has scrolled. Each chip shows
 * how many trips it holds.
 *
 * Phones get the design's single column of horizontal cards. Wider windows
 * get a grid (see getGridMetrics), so tablets, split screens and browsers
 * fill the space. Each filter has its own empty state.
 *
 * @example
 * ```tsx
 * import Trips from "@/components/Trips";
 *
 * <Trips
 *   trips={trips}
 *   loading={!loaded}
 *   error={error}
 *   refreshing={refreshing}
 *   onRefresh={refresh}
 *   onRetry={reload}
 *   onTripPress={openTrip}
 *   onExplore={goExplore}
 * />
 * ```
 */

import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { useCallback, useMemo, useRef, useState } from "react";
import { FlatList, type ListRenderItem, RefreshControl, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "@/components/Button";
import FilterChips from "@/components/FilterChips";
import LoadStatus from "@/components/LoadStatus";
import TripCard from "@/components/TripCard";
import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { getGridMetrics } from "@/utils/gridMetrics";
import {
  groupTrips,
  localIsoDate,
  TRIP_FILTERS,
  type Trip,
  type TripFilter,
} from "@/utils/tripFilter";
import { useWindowWidth } from "@/utils/useWindowWidth";

import { EMPTY_ICON_SIZE, styles } from "./Trips.styles";

const FILTER_LABELS: Record<TripFilter, string> = {
  upcoming: "Upcoming",
  past: "Past",
  cancelled: "Cancelled",
};

const EMPTY_STATES: Record<
  TripFilter,
  { icon: SymbolViewProps["name"]; title: string; text: string; showExplore: boolean }
> = {
  upcoming: {
    icon: { ios: "airplane", android: "flight", web: "flight" },
    title: "No upcoming trips",
    text: "Tours you book will show up here, with your dates and booking reference.",
    showExplore: true,
  },
  past: {
    icon: { ios: "clock.arrow.circlepath", android: "history", web: "history" },
    title: "No past trips yet",
    text: "Once you've been on a trip, you'll find it here.",
    showExplore: false,
  },
  cancelled: {
    icon: { ios: "xmark.circle", android: "cancel", web: "cancel" },
    title: "No cancelled trips",
    text: "Bookings you cancel will be listed here.",
    showExplore: false,
  },
};

/**
 * Define the props available for the Trips component.
 */
interface TripsProps {
  /** Every booking, in any order; the screen groups and sorts them. */
  trips: readonly Trip[];
  /** The whole list hasn't arrived yet; `trips` may hold some already. */
  loading?: boolean;
  /** Why the list couldn't be loaded or refreshed. */
  error?: string | null;
  refreshing?: boolean;
  onRefresh: () => void;
  onRetry: () => void;
  onTripPress: (trip: Trip) => void;
  /** Empty-state call to action on the Upcoming filter. */
  onExplore: () => void;
  /** YYYY-MM-DD that splits upcoming from past. Defaults to today on the device. */
  today?: string;
}

function EmptyState({ filter, onExplore }: { filter: TripFilter; onExplore: () => void }) {
  const { icon, title, text, showExplore } = EMPTY_STATES[filter];
  return (
    <View style={styles.empty} testID="TripsEmpty">
      <View style={styles.emptyIcon}>
        <SymbolView
          name={icon}
          size={EMPTY_ICON_SIZE}
          tintColor={tokens["color-brand"]}
          accessible={false}
        />
      </View>
      <Text style={styles.emptyTitle} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.emptyText}>{text}</Text>
      {showExplore && (
        <View style={styles.emptyAction}>
          <Button label="Explore tours" onPress={onExplore} />
        </View>
      )}
    </View>
  );
}

export default function Trips({
  trips,
  loading = false,
  error,
  refreshing = false,
  onRefresh,
  onRetry,
  onTripPress,
  onExplore,
  today,
}: TripsProps) {
  const width = useWindowWidth();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<Trip>>(null);
  const [filter, setFilter] = useState<TripFilter>("upcoming");

  // On wide windows the tab header above this screen already clears the status bar.
  const isWide = width >= layout.wideMinWidth;
  const { columns, cardWidth, gap, paddingHorizontal, maxWidth } = getGridMetrics(width);

  const todayIso = useMemo(() => today ?? localIsoDate(), [today]);
  const groups = useMemo(() => groupTrips(trips, todayIso), [trips, todayIso]);
  const visible = groups[filter];

  const options = useMemo(
    () =>
      TRIP_FILTERS.map((value) => ({
        value,
        label: FILTER_LABELS[value],
        // Not known until every booking is here.
        count: loading ? undefined : groups[value].length,
      })),
    [groups, loading],
  );

  const changeFilter = useCallback((next: TripFilter) => {
    setFilter(next);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, []);

  const cardStyle = useMemo(() => ({ width: cardWidth }), [cardWidth]);
  const renderItem = useCallback<ListRenderItem<Trip>>(
    ({ item }) => (
      <TripCard
        trip={item}
        onPress={onTripPress}
        style={cardStyle}
        testID={`TripCard-${item.booking.reference}`}
      />
    ),
    [onTripPress, cardStyle],
  );

  const isEmpty = visible.length === 0;
  const status = <LoadStatus label="Loading your trips" error={error} onRetry={onRetry} />;
  const frame = { maxWidth, paddingHorizontal };

  return (
    <View style={styles.root} testID="TripsTest">
      <View
        style={[
          styles.header,
          frame,
          { paddingTop: (isWide ? 0 : insets.top) + tokens["space-4"] },
        ]}
      >
        <Text style={styles.title} accessibilityRole="header">
          My trips
        </Text>
        <FilterChips
          label="Trip status"
          options={options}
          value={filter}
          onChange={changeFilter}
          testID="TripsFilter"
        />
      </View>

      <FlatList
        ref={listRef}
        // numColumns can't change on a mounted FlatList; remount when the grid reflows.
        key={columns}
        data={visible}
        keyExtractor={(trip) => String(trip.booking.id)}
        numColumns={columns}
        renderItem={renderItem}
        ListHeaderComponent={error && !loading ? status : undefined}
        ListEmptyComponent={loading ? status : <EmptyState filter={filter} onExplore={onExplore} />}
        ListFooterComponent={loading && !isEmpty ? status : undefined}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={tokens["color-brand"]}
            colors={[tokens["color-brand"]]}
          />
        }
        columnWrapperStyle={columns > 1 ? { gap } : undefined}
        contentContainerStyle={[
          styles.content,
          frame,
          isEmpty && styles.contentEmpty,
          { gap, paddingBottom: insets.bottom + tokens["space-6"] },
        ]}
        style={styles.list}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        windowSize={7}
        testID="TripsList"
      />
    </View>
  );
}
