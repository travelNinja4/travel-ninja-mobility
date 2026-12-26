/**
 * Booking step 3: price summary and payment method
 *
 * Owns the in-flight state of the payment, so the Pay button shows a spinner
 * and can't be tapped twice; the actual payment call is passed in.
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
  /** Rejecting shows a retry message instead of navigating away. */
  onPay: () => void | Promise<void>;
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
}: PaymentProps) {
  const [paying, setPaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const due = total + fees;

  const pay = async () => {
    if (paying) return;
    setPaying(true);
    setFailed(false);
    try {
      await onPay();
    } catch {
      setFailed(true);
    } finally {
      setPaying(false);
    }
  };

  return (
    <BookingScreen
      title="Payment"
      step={3}
      onBack={onBack}
      testID="PaymentTest"
      footer={
        <BookingFooter
          label={`Pay ${formatInr(due)}`}
          onPress={() => void pay()}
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
              disabled={paying}
              testID={`PaymentMethod-${option.value}`}
            />
          ))}
        </View>
      </Panel>

      {failed ? (
        <View style={styles.error} role="alert" accessibilityLiveRegion="polite">
          <Text style={styles.errorText}>
            The payment didn’t go through and you haven’t been charged. Please try again.
          </Text>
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
