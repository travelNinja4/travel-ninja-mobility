/**
 * Horizontal card for a booking with tour photo, status badge, departure, seats, amount and booking reference
 *
 * Photo on the left, details on the right, as in the My trips design. It
 * fills the width its parent gives it, so it works as a full-width row on
 * phones and as a grid cell on tablets and web. Memoised because it is
 * rendered in long lists that re-render when the filter changes.
 *
 * @example
 * ```tsx
 * import TripCard from "@/components/TripCard";
 *
 * <TripCard trip={{ booking, tour }} onPress={openTrip} />
 * ```
 */

import { Image } from "expo-image";
import { memo } from "react";
import { Pressable, type StyleProp, Text, View, type ViewStyle } from "react-native";

import StatusBadge, { type StatusBadgeTone } from "@/components/StatusBadge";
import type { BookingStatus } from "@/store/trips";
import { formatDate } from "@/utils/formatDate";
import { formatInr } from "@/utils/formatInr";
import type { Trip } from "@/utils/tripFilter";

import { styles } from "./TripCard.styles";

export const bookingStatusDisplay: Record<BookingStatus, { label: string; tone: StatusBadgeTone }> =
  {
    confirmed: { label: "Confirmed", tone: "success" },
    pending: { label: "Pending", tone: "warning" },
    expired: { label: "Expired", tone: "neutral" },
    completed: { label: "Completed", tone: "neutral" },
    cancelled: { label: "Cancelled", tone: "danger" },
  };

/**
 * Define the props available for the TripCard component.
 */
interface TripCardProps {
  trip: Trip;
  onPress: (trip: Trip) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

function TripCard({ trip, onPress, style, testID = "TripCardTest" }: TripCardProps) {
  const { booking, tour } = trip;
  const status = bookingStatusDisplay[booking.status];
  const isCancelled = booking.status === "cancelled";
  const date = formatDate(booking.departureDate);
  const seats = `${booking.seats} ${booking.seats === 1 ? "seat" : "seats"}`;
  const amount = formatInr(booking.amount);

  return (
    <Pressable
      onPress={() => onPress(trip)}
      accessibilityRole="button"
      accessibilityLabel={`${tour.title}, ${status.label}, departs ${date}, ${seats}, ${amount}, booking ${booking.reference}`}
      accessibilityHint="Opens the trip details"
      testID={testID}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
    >
      <View style={styles.media}>
        <Image
          source={tour.image}
          style={[styles.image, isCancelled && styles.imageMuted]}
          contentFit="cover"
          transition={200}
          recyclingKey={tour.id}
          accessible={false}
        />
      </View>

      <View style={styles.body}>
        <View style={styles.headerRow}>
          <Text style={styles.title} numberOfLines={2}>
            {tour.title}
          </Text>
          <StatusBadge label={status.label} tone={status.tone} testID={`${testID}-status`} />
        </View>

        <Text style={styles.meta} numberOfLines={1}>
          {date} · {seats}
        </Text>

        <View style={styles.footer}>
          <Text style={[styles.amount, isCancelled && styles.amountCancelled]} numberOfLines={1}>
            {amount}
          </Text>
          <Text style={styles.reference} numberOfLines={1}>
            {booking.reference}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default memo(TripCard);
