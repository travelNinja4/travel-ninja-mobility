/**
 * Booking step 3: price summary and payment method
 *
 * Owns the in-flight state of the payment, so the Pay button shows a spinner
 * and can't be tapped twice; the actual payment call is passed in. When the
 * booking can't be paid any more, Pay is replaced by a way back to the tour.
 *
 * @example
 * ```tsx
 * import Payment from "@/components/Payment";
 *
 * <Payment
 *   tourTitle={tour.title}
 *   seats={2}
 *   total={25000}
 *   method={method}
 *   onChangeMethod={setMethod}
 *   onBack={router.back}
 *   onPay={pay}
 *   onRestart={backToTour}
 * />
 * ```
 */

import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Text, View } from "react-native";

import BookingFooter from "@/components/BookingFooter";
import BookingScreen from "@/components/BookingScreen";
import Divider from "@/components/Divider";
import Panel from "@/components/Panel";
import RadioCard from "@/components/RadioCard";
import { tokens } from "@/constants/tokens";
import type { PaymentMethod } from "@/store/booking";
import { needsNewBooking } from "@/utils/bookingsApi";
import { errorMessage } from "@/utils/errorMessage";
import { formatInr } from "@/utils/formatInr";

import { SHIELD_SIZE, styles } from "./Payment.styles";

export const PAYMENT_METHODS: readonly {
  value: PaymentMethod;
  title: string;
  description?: string;
}[] = [
  { value: "upi", title: "UPI", description: "GPay, PhonePe, Paytm" },
  { value: "card", title: "Card", description: "Visa, Mastercard, RuPay" },
  { value: "netbanking", title: "Net banking" },
];

/**
 * Define the props available for the Payment component.
 */
interface PaymentProps {
  tourTitle: string;
  seats: number;
  /** Rupees due, before taxes and fees. */
  total: number;
  /** Rupees; the platform charges none today. */
  fees?: number;
  method: PaymentMethod;
  onChangeMethod: (method: PaymentMethod) => void;
  onBack: () => void;
  /** Reject with a user-facing message to show it. */
  onPay: () => void | Promise<void>;
  /** Leaves to book again, once the held seats are gone. */
  onRestart: () => void;
}

export default function Payment({
  tourTitle,
  seats,
  total,
  fees = 0,
  method,
  onChangeMethod,
  onBack,
  onPay,
  onRestart,
}: PaymentProps) {
  const [paying, setPaying] = useState(false);
  const [failure, setFailure] = useState<{ message: string; restart: boolean }>();
  const due = total + fees;

  const pay = async () => {
    if (paying) return;
    setPaying(true);
    setFailure(undefined);
    try {
      await onPay();
    } catch (error) {
      setFailure({ message: errorMessage(error), restart: needsNewBooking(error) });
    } finally {
      setPaying(false);
    }
  };

  return (
    <BookingScreen
      title="Payment"
      step={3}
      // Leaving mid-payment could lead to booking, and paying, twice.
      onBack={() => !paying && onBack()}
      testID="PaymentTest"
      footer={
        <BookingFooter
          label={failure?.restart ? "Back to tour" : `Pay ${formatInr(due)}`}
          onPress={failure?.restart ? onRestart : () => void pay()}
          loading={paying}
          testID="PaymentFooter"
        />
      }
    >
      <Panel spacing="sm">
        <View style={styles.row}>
          <Text style={styles.item}>
            {tourTitle} × {seats}
          </Text>
          <Text style={styles.amount}>{formatInr(total)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.muted}>Taxes & fees</Text>
          <Text style={styles.muted}>{formatInr(fees)}</Text>
        </View>
        <Divider />
        <View style={styles.row}>
          <Text style={styles.amount}>Total due</Text>
          <Text style={[styles.amount, styles.due]}>{formatInr(due)}</Text>
        </View>
      </Panel>

      <Panel title="Pay with" spacing="sm">
        <View style={styles.methods} accessibilityRole="radiogroup" accessibilityLabel="Pay with">
          {PAYMENT_METHODS.map((option) => (
            <RadioCard
              key={option.value}
              title={option.title}
              description={option.description}
              selected={method === option.value}
              onPress={() => onChangeMethod(option.value)}
              disabled={paying || failure?.restart}
              testID={`PaymentMethod-${option.value}`}
            />
          ))}
        </View>
      </Panel>

      {failure ? (
        <View style={styles.error} role="alert" accessibilityLiveRegion="polite">
          <Text style={styles.errorText}>{failure.message}</Text>
        </View>
      ) : null}

      <Panel style={styles.secure}>
        <SymbolView
          name={{ ios: "checkmark.shield", android: "shield", web: "shield" }}
          size={SHIELD_SIZE}
          tintColor={tokens["color-text-secondary"]}
          accessible={false}
        />
        <Text style={[styles.muted, styles.grow]}>
          Payments are processed securely. You’ll receive a booking confirmation and can message the
          agency anytime.
        </Text>
      </Panel>
    </BookingScreen>
  );
}
