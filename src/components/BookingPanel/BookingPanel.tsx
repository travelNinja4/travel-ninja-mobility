/**
 * Price per person and Select seats call to action, as a bottom bar on phones or a side card on wide screens
 *
 * @example
 * ```tsx
 * import BookingPanel from "@/components/BookingPanel";
 *
 * <BookingPanel variant="bar" price={12500} seatsLeft={4} onSelectSeats={openSeatPicker} />
 * ```
 */

import { Text, View } from "react-native";

import Button from "@/components/Button";
import { formatInr } from "@/utils/formatInr";

import { styles } from "./BookingPanel.styles";

export type BookingPanelVariant = "bar" | "card";

/** At or below this many seats the card warns that the tour is filling up. */
export const LOW_SEATS_THRESHOLD = 5;

/**
 * Define the props available for the BookingPanel component.
 */
interface BookingPanelProps {
  price: number;
  seatsLeft: number;
  onSelectSeats: () => void;
  /** Why the tour can't be booked yet, shown on the disabled button. */
  unavailableLabel?: string;
  variant?: BookingPanelVariant;
  /** Card only: dates line, e.g. "15 Jan – 17 Jan 2027". */
  dates?: string;
  /** Bar only: home-indicator inset to pad below the button. */
  bottomInset?: number;
  testID?: string;
}

export default function BookingPanel({
  price,
  seatsLeft,
  onSelectSeats,
  unavailableLabel,
  variant = "bar",
  dates,
  bottomInset = 0,
  testID = "BookingPanelTest",
}: BookingPanelProps) {
  const soldOut = seatsLeft <= 0;
  const button = (
    <Button
      label={soldOut ? "Sold out" : (unavailableLabel ?? "Select seats")}
      onPress={onSelectSeats}
      disabled={soldOut || !!unavailableLabel}
      testID={`${testID}-button`}
    />
  );

  if (variant === "card") {
    return (
      <View style={styles.card} testID={testID}>
        <Text style={styles.from}>From</Text>
        <Text style={styles.priceLarge}>
          {formatInr(price)} <Text style={styles.perPerson}>/ person</Text>
        </Text>
        {dates ? <Text style={styles.detail}>{dates}</Text> : null}
        <Text
          style={[styles.detail, !soldOut && seatsLeft <= LOW_SEATS_THRESHOLD && styles.lowSeats]}
        >
          {soldOut ? "No seats left" : `${seatsLeft} ${seatsLeft === 1 ? "seat" : "seats"} left`}
        </Text>
        <View style={styles.cardButton}>{button}</View>
      </View>
    );
  }

  return (
    <View
      style={[styles.bar, { paddingBottom: bottomInset + styles.bar.paddingTop }]}
      testID={testID}
    >
      <View>
        <Text style={styles.from}>From</Text>
        <Text style={styles.price}>{formatInr(price)}</Text>
        <Text style={styles.perPerson}>/ person</Text>
      </View>
      <View style={styles.barButton}>{button}</View>
    </View>
  );
}
