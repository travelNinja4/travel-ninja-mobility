/**
 * Saved tours screen: responsive list of the tours the traveler has hearted, with an empty state
 *
 * Phones get the design's single column of horizontal cards. Wider windows
 * fit as many columns as cards of at least MIN_CARD_WIDTH allow (up to
 * MAX_COLUMNS), so tablets, split screens and browsers all fill the space.
 *
 * @example
 * ```tsx
 * import Favorites from "@/components/Favorites";
 *
 * <Favorites tours={savedTours} onTourPress={openTour} onRemove={unsave} onExplore={goExplore} />
 * ```
 */

import { SymbolView } from "expo-symbols";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "@/components/Button";
import SavedTourCard from "@/components/SavedTourCard";
import { tokens } from "@/constants/tokens";
import { getGridMetrics } from "@/utils/gridMetrics";
import type { TourSummary } from "@/utils/toursApi";
import { useWindowWidth } from "@/utils/useWindowWidth";

import { EMPTY_ICON_SIZE, styles } from "./Favorites.styles";

/**
 * Define the props available for the Favorites component.
 */
interface FavoritesProps {
  /** Saved tours, in the order to show them (most recently saved first). */
  tours: readonly TourSummary[];
  onTourPress: (tour: TourSummary) => void;
  onRemove: (tour: TourSummary) => void;
  /** Some saved tours are still on their way. */
  loading?: boolean;
  /** Some saved tours failed to load; shown with a retry button. */
  error?: string;
  onRetry?: () => void;
  /** Empty-state call to action. */
  onExplore: () => void;
}

function EmptyState({ onExplore }: { onExplore: () => void }) {
  return (
    <View style={styles.empty} testID="FavoritesEmpty">
      <View style={styles.emptyIcon}>
        <SymbolView
          name={{ ios: "heart", android: "favorite_border", web: "favorite_border" }}
          size={EMPTY_ICON_SIZE}
          tintColor={tokens["color-brand"]}
          accessible={false}
        />
      </View>
      <Text style={styles.emptyTitle} accessibilityRole="header">
        No saved tours yet
      </Text>
      <Text style={styles.emptyText}>
        Tap the heart on any tour to save it here and come back to it later.
      </Text>
      <View style={styles.emptyAction}>
        <Button label="Explore tours" onPress={onExplore} />
      </View>
    </View>
  );
}

export default function Favorites({
  tours,
  loading = false,
  error,
  onRetry,
  onTourPress,
  onRemove,
  onExplore,
}: FavoritesProps) {
  const width = useWindowWidth();
  const insets = useSafeAreaInsets();
  const { columns, cardWidth, gap, paddingHorizontal } = getGridMetrics(width);
  const isEmpty = tours.length === 0;
  const status = loading ? (
    <ActivityIndicator
      color={tokens["color-brand"]}
      style={styles.status}
      accessibilityLabel="Loading saved tours"
    />
  ) : error ? (
    <View style={styles.status} role="alert">
      <Text style={styles.emptyText}>{error}</Text>
      {onRetry ? <Button variant="secondary" label="Try again" onPress={onRetry} /> : null}
    </View>
  ) : null;

  return (
    <FlatList
      // numColumns can't change on a mounted FlatList; remount when the grid reflows.
      key={columns}
      data={tours}
      keyExtractor={(tour) => tour.id}
      numColumns={columns}
      renderItem={({ item }) => (
        <SavedTourCard
          tour={item}
          onPress={onTourPress}
          onRemove={onRemove}
          style={{ width: cardWidth }}
          testID={`SavedTourCard-${item.id}`}
        />
      )}
      ListHeaderComponent={
        isEmpty ? undefined : (
          <Text style={styles.count} accessibilityRole="summary">
            {tours.length} saved {tours.length === 1 ? "tour" : "tours"}
          </Text>
        )
      }
      ListEmptyComponent={status ?? <EmptyState onExplore={onExplore} />}
      ListFooterComponent={isEmpty ? undefined : (status ?? undefined)}
      columnWrapperStyle={columns > 1 ? { gap } : undefined}
      contentContainerStyle={[
        styles.content,
        isEmpty && styles.contentEmpty,
        { gap, paddingHorizontal, paddingBottom: insets.bottom + tokens["space-6"] },
      ]}
      style={styles.list}
      showsVerticalScrollIndicator={false}
      testID="FavoritesTest"
    />
  );
}
