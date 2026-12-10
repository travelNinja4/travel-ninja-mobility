/**
 * Explore tab: greeting header with actions and a responsive grid of featured tour cards
 *
 * Phones get the design's single column with the brand row on top. Wider
 * windows fill the space with a grid: the column count comes from how many
 * cards of at least MIN_CARD_WIDTH fit, so it adapts to tablets, split
 * screens and any browser size rather than fixed device breakpoints.
 *
 * @example
 * ```tsx
 * // src/app/(tabs)/explore.tsx
 * import Explore from "@/components/Explore";
 *
 * export default function ExploreScreen() {
 *   return <Explore tours={mockTours} />;
 * }
 * ```
 */

import { FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import BrandLogo from "@/components/BrandLogo";
import HeaderActions from "@/components/HeaderActions";
import TourCard from "@/components/TourCard";
import type { Tour } from "@/constants/mockTours";
import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { useFavoritesStore, useIsFavorite } from "@/store/favorites";
import { useWindowWidth } from "@/utils/useWindowWidth";

import { getGridMetrics, styles } from "./Explore.styles";

/**
 * Define the props available for the Explore component.
 */
interface ExploreProps {
  tours: readonly Tour[];
  /** Shown in the greeting, e.g. "Hi, Sneha". */
  firstName?: string;
  onTourPress?: (tour: Tour) => void;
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
  tour: Tour;
  onPress?: (tour: Tour) => void;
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

export default function Explore({ tours, firstName, onTourPress }: ExploreProps) {
  const width = useWindowWidth();
  const insets = useSafeAreaInsets();
  // On wide windows the TabNavigator header already shows the brand and actions.
  const isWide = width >= layout.wideMinWidth;
  const { columns, cardWidth, gap, paddingHorizontal } = getGridMetrics(width);
  const greeting = firstName ? `Hi, ${firstName}` : undefined;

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
      <Text style={styles.sectionTitle} accessibilityRole="header">
        Featured tours
      </Text>
    </View>
  );

  return (
    <FlatList
      // numColumns can't change on a mounted FlatList; remount when the grid reflows.
      key={columns}
      data={tours}
      keyExtractor={(tour) => tour.id}
      numColumns={columns}
      renderItem={({ item }) => (
        <SaveableTourCard tour={item} onPress={onTourPress} width={cardWidth} />
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={<Text style={styles.empty}>No featured tours right now.</Text>}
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
      showsVerticalScrollIndicator={false}
      testID="ExploreTest"
    />
  );
}
