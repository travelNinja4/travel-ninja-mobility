/**
 * Horizontal card for a saved tour with photo, title, agency, price and a heart to remove it
 *
 * Photo on the left, details on the right, as in the Saved tours design. It
 * fills the width its parent gives it, so it works as a full-width row on
 * phones and as a grid cell on tablets and web.
 *
 * @example
 * ```tsx
 * import SavedTourCard from "@/components/SavedTourCard";
 *
 * <SavedTourCard tour={tour} onPress={openTour} onRemove={(t) => removeFavorite(t.id)} />
 * ```
 */

import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { Pressable, type StyleProp, Text, View, type ViewStyle } from "react-native";

import HeartIcon from "@/components/HeartIcon";
import { tokens } from "@/constants/tokens";
import { formatInr } from "@/utils/formatInr";
import type { TourSummary } from "@/utils/toursApi";

import { HEART_SIZE, STAR_SIZE, styles } from "./SavedTourCard.styles";

/**
 * Define the props available for the SavedTourCard component.
 */
interface SavedTourCardProps {
  tour: TourSummary;
  onPress: (tour: TourSummary) => void;
  /** Un-saves the tour from the heart. */
  onRemove: (tour: TourSummary) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export default function SavedTourCard({
  tour,
  onPress,
  onRemove,
  style,
  testID = "SavedTourCardTest",
}: SavedTourCardProps) {
  const price = formatInr(tour.price);
  const days = `${tour.durationDays} ${tour.durationDays === 1 ? "day" : "days"}`;

  return (
    <Pressable
      onPress={() => onPress(tour)}
      accessibilityRole="button"
      accessibilityLabel={`${tour.title}, ${tour.destination}, ${days}, ${tour.agency ? `by ${tour.agency}, ` : ""}${price} per person`}
      accessibilityHint="Opens the tour details"
      testID={testID}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
    >
      <View style={styles.media}>
        <Image
          source={tour.image}
          style={styles.image}
          contentFit="cover"
          transition={200}
          recyclingKey={tour.id}
          accessible={false}
        />
      </View>

      <View style={styles.body}>
        <View style={styles.headerRow}>
          <View style={styles.titleBlock}>
            <Text style={styles.title} numberOfLines={2}>
              {tour.title}
            </Text>
            <Text style={styles.agency} numberOfLines={1}>
              {tour.agency}
            </Text>
          </View>
          <Pressable
            onPress={() => onRemove(tour)}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${tour.title} from saved`}
            hitSlop={8}
            testID={`${testID}-remove`}
            style={({ pressed }) => [styles.heart, pressed && styles.heartPressed]}
          >
            <HeartIcon filled size={HEART_SIZE} color={tokens["color-danger"]} />
          </Pressable>
        </View>

        <Text style={styles.meta} numberOfLines={1}>
          {tour.destination} · {days}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.price}>
            {price} <Text style={styles.perPerson}>/ person</Text>
          </Text>
          <View style={styles.rating}>
            <SymbolView
              name={{ ios: "star.fill", android: "star", web: "star" }}
              size={STAR_SIZE}
              tintColor={tokens["color-rating"]}
              accessible={false}
            />
            <Text style={styles.ratingText}>{tour.rating.toFixed(1)}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
