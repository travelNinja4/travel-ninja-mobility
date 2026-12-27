/**
 * Trip detail screen: booking summary, travelers, tour info and cancellation
 *
 * One centred column on every screen size, as in the design: the tour photo
 * card, the booking facts (2×2 on phones, one row of 4 from tablet width up),
 * the travelers on the booking, then the actions for the trip's filter:
 *
 * - Upcoming: Tour info, plus Request cancellation until the trip starts.
 * - Past: no actions, the trip is over.
 * - Cancelled or expired: Book again.
 *
 * Pulling down refreshes the booking.
 *
 * @example
 * ```tsx
 * import TripDetail from "@/components/TripDetail";
 *
 * <TripDetail
 *   trip={trip}
 *   onTourInfo={openTour}
 *   onRequestCancellation={askToCancel}
 *   onBookAgain={rebook}
 *   onRefresh={refresh}
 * />
 * ```
 */

import { Image } from "expo-image";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { useMemo } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "@/components/Button";
import Panel from "@/components/Panel";
import StatusBadge from "@/components/StatusBadge";
import { bookingStatusDisplay } from "@/components/TripCard";
import { layout } from "@/constants/navigation";
import { phoneCountry } from "@/constants/phoneCountry";
import { tokens } from "@/constants/tokens";
import type { PaymentMethod } from "@/store/booking";
import type { Booking, PaymentStatus } from "@/store/trips";
import type { Gender } from "@/utils/authApi";
import { formatDate } from "@/utils/formatDate";
import { formatInr } from "@/utils/formatInr";
import { localIsoDate, type Trip, tripFilterOf } from "@/utils/tripFilter";
import { useWindowWidth } from "@/utils/useWindowWidth";

import { NOTICE_ICON_SIZE, styles } from "./TripDetail.styles";

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  upi: "UPI",
  card: "Card",
  netbanking: "Net banking",
};

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Not paid",
  paid: "Paid",
  refunded: "Refunded",
};

const GENDER_LABELS: Record<Gender, string> = { female: "Female", male: "Male" };

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** "2 adults" or "1 adult, 1 child". */
export const travelerSummary = ({ adults, children }: Booking): string => {
  const parts = [plural(adults, "adult", "adults")];
  if (children > 0) parts.push(plural(children, "child", "children"));
  return parts.join(", ");
};

/** The traveler can cancel until the day the trip starts. */
export const canRequestCancellation = (booking: Booking, todayIso: string): boolean =>
  (booking.status === "confirmed" || booking.status === "pending") &&
  booking.departureDate > todayIso;

/**
 * Define the props available for the TripDetail component.
 */
interface TripDetailProps {
  trip: Trip;
  onTourInfo: (trip: Trip) => void;
  /** Asked to cancel; the caller confirms with the traveler and cancels. */
  onRequestCancellation: (trip: Trip) => void;
  /** Cancelled trips: start a new booking of the same tour. */
  onBookAgain: (trip: Trip) => void;
  onRefresh: () => void;
  refreshing?: boolean;
  /** Why the booking couldn't be brought up to date; the details shown may be old. */
  refreshError?: string;
  /** YYYY-MM-DD that splits upcoming from past trips. Defaults to today on the device. */
  today?: string;
  testID?: string;
}

function Stat({ label, value, caption }: { label: string; value: string; caption?: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue} numberOfLines={1}>
        {value}
      </Text>
      {caption ? (
        <Text style={styles.statCaption} numberOfLines={1}>
          {caption}
        </Text>
      ) : null}
    </View>
  );
}

function Notice({
  tone,
  icon,
  children,
}: {
  tone: "warning" | "danger" | "neutral";
  icon: SymbolViewProps["name"];
  children: string;
}) {
  const color = {
    warning: tokens["color-warning"],
    danger: tokens["color-danger"],
    neutral: tokens["color-text-secondary"],
  }[tone];
  return (
    <View style={[styles.notice, styles[`notice_${tone}`]]} accessibilityRole="summary">
      <SymbolView name={icon} size={NOTICE_ICON_SIZE} tintColor={color} accessible={false} />
      <Text style={[styles.noticeText, { color }]}>{children}</Text>
    </View>
  );
}

function Travelers({ booking }: { booking: Booking }) {
  const { lead, guests = [], specialRequests } = booking;
  if (!lead && !specialRequests) return null;

  const contact = lead
    ? [lead.email, lead.phone && `${phoneCountry.dialCode} ${lead.phone}`]
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <Panel title="Travelers" spacing="sm" testID="TripDetailTravelers">
      {lead ? (
        <View style={styles.traveler}>
          <View style={styles.travelerRow}>
            <Text style={styles.travelerName}>{lead.name}</Text>
            <StatusBadge label="Lead traveler" tone="success" />
          </View>
          {contact ? <Text style={styles.muted}>{contact}</Text> : null}
        </View>
      ) : null}

      {guests.map((guest, i) => (
        <View key={`${guest.name}-${i}`} style={[styles.traveler, styles.travelerDivider]}>
          <View style={styles.travelerRow}>
            <Text style={styles.travelerName}>{guest.name || `Guest ${i + 1}`}</Text>
            <Text style={styles.muted}>
              {guest.ageGroup === "child"
                ? "Child"
                : ["Adult", guest.gender && GENDER_LABELS[guest.gender]]
                    .filter(Boolean)
                    .join(" · ")}
            </Text>
          </View>
        </View>
      ))}

      {specialRequests ? (
        <View style={[styles.traveler, lead && styles.travelerDivider]}>
          <Text style={styles.statLabel}>Special requests</Text>
          <Text style={styles.body}>{specialRequests}</Text>
        </View>
      ) : null}
    </Panel>
  );
}

export default function TripDetail({
  trip,
  onTourInfo,
  onRequestCancellation,
  onBookAgain,
  onRefresh,
  refreshing = false,
  refreshError,
  today,
  testID = "TripDetailTest",
}: TripDetailProps) {
  const { booking, tour } = trip;
  const width = useWindowWidth();
  const insets = useSafeAreaInsets();
  const isTablet = width >= layout.tabletMinWidth;

  const todayIso = useMemo(() => today ?? localIsoDate(), [today]);
  const status = bookingStatusDisplay[booking.status];
  // Same grouping as the My trips filters, so the actions match the list the trip came from.
  const filter = tripFilterOf(booking, todayIso);
  const isCancelled = filter === "cancelled";
  const isPast = filter === "past";
  const canCancel = canRequestCancellation(booking, todayIso);

  const statCell = [styles.statCell, isTablet && styles.statCellQuarter];

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + tokens["space-6"] }]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={tokens["color-brand"]}
          colors={[tokens["color-brand"]]}
        />
      }
      testID={testID}
    >
      <View style={styles.column}>
        <View style={styles.tourCard}>
          <View style={styles.media}>
            <Image
              source={tour.image}
              style={[styles.image, isCancelled && styles.imageMuted]}
              contentFit="cover"
              transition={200}
              accessible={false}
            />
          </View>
          <View style={styles.tourBody}>
            <View style={styles.tourHeader}>
              <Text style={styles.tourTitle} accessibilityRole="header">
                {tour.title}
              </Text>
              <StatusBadge label={status.label} tone={status.tone} testID={`${testID}-status`} />
            </View>
            <Text style={styles.muted} selectable>
              {[booking.reference, tour.agency].filter(Boolean).join(" · ")}
            </Text>
          </View>
        </View>

        {refreshError ? (
          <Notice
            tone="warning"
            icon={{ ios: "exclamationmark.triangle", android: "warning", web: "warning" }}
          >
            {`${refreshError} These details may be out of date.`}
          </Notice>
        ) : null}

        {booking.status === "expired" ? (
          <Notice tone="neutral" icon={{ ios: "clock", android: "schedule", web: "schedule" }}>
            This booking wasn’t paid in time, so its seats were released.
          </Notice>
        ) : isCancelled ? (
          <Notice tone="danger" icon={{ ios: "xmark.circle", android: "cancel", web: "cancel" }}>
            {booking.cancelledAt
              ? "You cancelled this booking. Any refund follows the agency's cancellation policy."
              : "This booking was cancelled."}
          </Notice>
        ) : isPast ? (
          <Notice
            tone="neutral"
            icon={{ ios: "checkmark.circle", android: "check_circle", web: "check_circle" }}
          >
            This trip has ended. We hope you had a great time!
          </Notice>
        ) : booking.status === "pending" ? (
          <Notice tone="warning" icon={{ ios: "clock", android: "schedule", web: "schedule" }}>
            {booking.paymentStatus === "unpaid"
              ? "This booking is waiting for payment."
              : `Waiting for ${tour.agency ?? "the agency"} to confirm your seats. We'll notify you when they do.`}
          </Notice>
        ) : null}

        <View style={styles.stats}>
          <View style={statCell}>
            <Stat
              label="Departure"
              value={formatDate(booking.departureDate)}
              caption={`Returns ${formatDate(booking.returnDate)}`}
            />
          </View>
          <View style={statCell}>
            <Stat label="Seats" value={travelerSummary(booking)} />
          </View>
          <View style={statCell}>
            <Stat label="Amount" value={formatInr(booking.amount)} />
          </View>
          <View style={statCell}>
            <Stat
              label="Payment"
              value={PAYMENT_STATUS_LABELS[booking.paymentStatus]}
              caption={booking.paymentMethod && PAYMENT_METHOD_LABELS[booking.paymentMethod]}
            />
          </View>
        </View>

        <Travelers booking={booking} />

        {filter === "upcoming" ? (
          <View style={styles.actions}>
            <Button
              variant="secondary"
              label="Tour info"
              onPress={() => onTourInfo(trip)}
              accessibilityHint="Opens the itinerary, inclusions and policies for this tour"
              testID={`${testID}-tourInfo`}
            />
            {canCancel ? (
              <>
                <Button
                  variant="danger"
                  label="Request cancellation"
                  onPress={() => onRequestCancellation(trip)}
                  testID={`${testID}-cancel`}
                />
                {tour.cancellationPolicy ? (
                  <Text style={styles.policy}>{tour.cancellationPolicy}</Text>
                ) : null}
              </>
            ) : null}
          </View>
        ) : null}

        {isCancelled ? (
          <View style={styles.actions}>
            <Button
              label="Book again"
              onPress={() => onBookAgain(trip)}
              accessibilityHint={`Starts a new booking for ${tour.title}`}
              testID={`${testID}-bookAgain`}
            />
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}
