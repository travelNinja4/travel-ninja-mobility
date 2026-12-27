/**
 * Booking step 1: pick the number of seats and see the total
 *
 * @example
 * ```tsx
 * import SelectSeats from "@/components/SelectSeats";
 *
 * <SelectSeats
 *   tour={tour}
 *   seats={seats}
 *   onChangeSeats={setSeats}
 *   onBack={router.back}
 *   onContinue={() => router.push(`/book/${tour.id}/travelers`)}
 *   onMessageAgency={openChat}
 * />
 * ```
 */

import { Text, View } from "react-native";

import BookingFooter from "@/components/BookingFooter";
import BookingScreen from "@/components/BookingScreen";
import Button from "@/components/Button";
import Divider from "@/components/Divider";
import Panel from "@/components/Panel";
import QuantityStepper from "@/components/QuantityStepper";
import { formatDateRange } from "@/utils/formatDateRange";
import { formatInr } from "@/utils/formatInr";
import type { BookableTour } from "@/utils/toursApi";

import { styles } from "./SelectSeats.styles";

/** Larger groups book through the agency directly. */
export const MAX_SEATS_PER_BOOKING = 10;

/**
 * Define the props available for the SelectSeats component.
 */
interface SelectSeatsProps {
  tour: BookableTour;
  seats: number;
  onChangeSeats: (seats: number) => void;
  onBack: () => void;
  onContinue: () => void;
  onMessageAgency: () => void;
}

export default function SelectSeats({
  tour,
  seats,
  onChangeSeats,
  onBack,
  onContinue,
  onMessageAgency,
}: SelectSeatsProps) {
  const soldOut = tour.seatsLeft <= 0;
  const maxSeats = Math.min(tour.seatsLeft, MAX_SEATS_PER_BOOKING);
  // The seats went to someone else after they were picked.
  const tooMany = !soldOut && seats > maxSeats;
  const total = tour.price * seats;
  const available = `${tour.seatsLeft} ${tour.seatsLeft === 1 ? "seat" : "seats"} available`;

  return (
    <BookingScreen
      title="Book seats"
      step={1}
      onBack={onBack}
      testID="SelectSeatsTest"
      footer={
        <BookingFooter
          summaryLabel="Total"
          summaryValue={soldOut ? undefined : formatInr(total)}
          label={soldOut ? "Sold out" : "Continue"}
          onPress={onContinue}
          disabled={soldOut || tooMany}
          accessibilityHint="Continues to traveler details"
        />
      }
    >
      <Panel>
        <View style={styles.tour}>
          <Text style={styles.tourTitle}>{tour.title}</Text>
          <Text style={styles.dates}>{formatDateRange(tour.departureDate, tour.returnDate)}</Text>
          <Text style={[styles.muted, soldOut && styles.soldOut]}>
            {soldOut ? "No seats left" : available}
          </Text>
        </View>

        {tooMany ? (
          <Text
            style={[styles.muted, styles.soldOut]}
            role="alert"
            accessibilityLiveRegion="polite"
          >
            Only {maxSeats} {maxSeats === 1 ? "seat" : "seats"} left. Choose fewer seats to
            continue.
          </Text>
        ) : null}

        <View style={styles.row}>
          <View style={styles.grow}>
            <Text style={styles.label}>Seats</Text>
            <Text style={styles.muted}>{formatInr(tour.price)} per person</Text>
          </View>
          {soldOut ? null : (
            <QuantityStepper
              label="Seats"
              value={seats}
              min={1}
              max={maxSeats}
              onChange={onChangeSeats}
            />
          )}
        </View>

        {soldOut ? null : (
          <>
            <Divider />
            <View style={styles.row}>
              <Text style={[styles.muted, styles.grow]}>
                {formatInr(tour.price)} × {seats}
              </Text>
              <Text style={styles.total}>{formatInr(total)}</Text>
            </View>
          </>
        )}
      </Panel>

      <Panel title="Need help?" spacing="sm">
        <Text style={styles.muted}>Ask the agency about kids, meals or add-ons before paying.</Text>
        <View style={styles.helpButton}>
          <Button
            variant="secondary"
            label={`Message ${tour.agency ?? "the agency"}`}
            onPress={onMessageAgency}
          />
        </View>
      </Panel>
    </BookingScreen>
  );
}
