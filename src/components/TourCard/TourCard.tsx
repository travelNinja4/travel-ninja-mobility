/**
 * Tour summary card with photo, category badge, destination, agency, price per person and rating
 *
 * Fills the width its parent gives it, so the same card works as a single
 * full-width column on phones and as a grid cell on tablets and web.
 *
 * @example
 * ```tsx
 * import TourCard from "@/components/TourCard";
 *
 * <TourCard tour={tour} onPress={() => router.push(`/tours/${tour.id}`)} />
 * ```
 */

import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { Pressable, type StyleProp, Text, View, type ViewStyle } from "react-native";

import HeartIcon from "@/components/HeartIcon";
import { tokens } from "@/constants/tokens";
import { formatInr } from "@/utils/formatInr";
import type { TourSummary } from "@/utils/toursApi";

import { SAVE_ICON_SIZE, STAR_SIZE, styles } from "./TourCard.styles";

/**
 * Define the props available for the TourCard component.
 */
interface TourCardProps {
  tour: TourSummary;
  /** Omit to render a non-interactive card. */
  onPress?: (tour: TourSummary) => void;
  isSaved?: boolean;
  /** Shows a heart over the photo. Omit to hide it. */
  onToggleSave?: (tour: TourSummary) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export default function TourCard({
  tour,
  onPress,
  isSaved = false,
  onToggleSave,
  style,
  testID = "TourCardTest",
}: TourCardProps) {
  const price = formatInr(tour.price);
  const days = `${tour.durationDays} ${tour.durationDays === 1 ? "day" : "days"}`;

  return (
    <Pressable
      onPress={onPress ? () => onPress(tour) : undefined}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      // One concise announcement instead of seven separate text nodes.
      accessibilityLabel={`${tour.title}, ${tour.destination}, ${days}, ${tour.agency ? `by ${tour.agency}, ` : ""}${price} per person, rated ${tour.rating}`}
      accessibilityHint={onPress ? "Opens the tour details" : undefined}
      testID={testID}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
    >
      <View style={styles.media}>
        <Image
          source={tour.image}
          style={styles.image}
          contentFit="cover"
          transition={200}
          // Lets list cells reuse the view without flashing the previous photo.
          recyclingKey={tour.id}
          accessible={false}
        />
        {tour.category ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{tour.category}</Text>
          </View>
        ) : null}
        {onToggleSave ? (
          <Pressable
            onPress={() => onToggleSave(tour)}
            accessibilityRole="button"
            accessibilityLabel={isSaved ? `Remove ${tour.title} from saved` : `Save ${tour.title}`}
            accessibilityState={{ selected: isSaved }}
            hitSlop={8}
            testID={`${testID}-save`}
            style={({ pressed }) => [styles.saveButton, pressed && styles.saveButtonPressed]}
          >
            <HeartIcon
              filled={isSaved}
              size={SAVE_ICON_SIZE}
              color={isSaved ? tokens["color-danger"] : tokens["color-text"]}
            />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={styles.meta} numberOfLines={1}>
          {tour.destination} · {days}
        </Text>
        <Text style={styles.title} numberOfLines={1}>
          {tour.title}
        </Text>
        <Text style={styles.agency} numberOfLines={1}>
          {tour.agency}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.price}>
            {price} <Text style={styles.perPerson}>/ person</Text>
          </Text>
          <View style={styles.rating}>
            <SymbolView
              name={{ ios: "star", android: "star", web: "star" }}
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
