/**
 * Booking confirmation with reference, amount paid and next actions
 *
 * The end of the flow, so it has no back button: the actions below are the
 * only ways on (trip, agency chat or back to Explore).
 *
 * @example
 * ```tsx
 * import BookingConfirmed from "@/components/BookingConfirmed";
 *
 * <BookingConfirmed
 *   reference="TN-2027-1049"
 *   tourTitle="Coorg Weekend Escape"
 *   departureDate="2027-01-15"
 *   seats={2}
 *   amount={25000}
 *   agency="Wanderly Travels"
 *   onViewTrip={openTrip}
 *   onMessageAgency={openChat}
 *   onBackToExplore={goHome}
 * />
 * ```
 */

import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "@/components/Button";
import Panel from "@/components/Panel";
import { tokens } from "@/constants/tokens";
import { formatDate } from "@/utils/formatDate";
import { formatInr } from "@/utils/formatInr";

import { CHECK_SIZE, styles } from "./BookingConfirmed.styles";

/**
 * Define the props available for the BookingConfirmed component.
 */
interface BookingConfirmedProps {
  reference: string;
  tourTitle: string;
  /** ISO date, YYYY-MM-DD. */
  departureDate: string;
  seats: number;
  /** Rupees paid. */
  amount: number;
  agency: string;
  onViewTrip: () => void;
  onMessageAgency: () => void;
  onBackToExplore: () => void;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      {children}
    </View>
  );
}

export default function BookingConfirmed({
  reference,
  tourTitle,
  departureDate,
  seats,
  amount,
  agency,
  onViewTrip,
  onMessageAgency,
  onBackToExplore,
}: BookingConfirmedProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root} testID="BookingConfirmedTest">
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + tokens["space-9"],
            paddingBottom: insets.bottom + tokens["space-6"],
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.column}>
          <View style={styles.hero}>
            <View style={styles.check}>
              <SymbolView
                name={{ ios: "checkmark", android: "check", web: "check" }}
                size={CHECK_SIZE}
                tintColor={tokens["color-success"]}
                accessible={false}
              />
            </View>
            <Text style={styles.title} accessibilityRole="header">
              Booking confirmed
            </Text>
            <Text style={styles.lead}>
              {reference} · {tourTitle}
              {"\n"}
              {formatDate(departureDate)} · {seats} {seats === 1 ? "seat" : "seats"}
            </Text>
          </View>

          <Panel spacing="sm">
            <Row label="Amount paid">
              <Text style={styles.rowValue}>{formatInr(amount)}</Text>
            </Row>
            <Row label="Agency">
              <Text style={styles.rowValue}>{agency}</Text>
            </Row>
            <Row label="Payment">
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Paid</Text>
              </View>
            </Row>
          </Panel>

          <View style={styles.actions}>
            <Button label="View trip" onPress={onViewTrip} />
            <Button variant="secondary" label="Message agency" onPress={onMessageAgency} />
            <Button variant="ghost" label="Back to explore" onPress={onBackToExplore} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
