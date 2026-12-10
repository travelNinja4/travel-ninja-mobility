/**
 * Booking step 2: lead traveler contact details, guest names and special requests
 *
 * Errors appear only after the first Continue attempt, then update live as the
 * user fixes them. On tablets and desktop, short fields pair up side by side.
 *
 * @example
 * ```tsx
 * import TravelerDetails from "@/components/TravelerDetails";
 *
 * <TravelerDetails
 *   seats={2}
 *   total={25000}
 *   lead={lead}
 *   guests={guests}
 *   specialRequests={notes}
 *   onChangeLead={updateLead}
 *   onChangeGuest={updateGuest}
 *   onChangeSpecialRequests={setNotes}
 *   onBack={router.back}
 *   onContinue={goToPayment}
 * />
 * ```
 */

import { type ReactNode, useState } from "react";
import { Text, View } from "react-native";

import BookingFooter from "@/components/BookingFooter";
import BookingScreen from "@/components/BookingScreen";
import Panel from "@/components/Panel";
import PhoneInput from "@/components/PhoneInput";
import SegmentedControl from "@/components/SegmentedControl";
import TextField from "@/components/TextField";
import { layout } from "@/constants/navigation";
import { phoneCountry } from "@/constants/phoneCountry";
import type { AgeGroup, Guest, LeadTraveler } from "@/store/booking";
import { formatInr } from "@/utils/formatInr";
import { hasTravelerErrors, validateTravelers } from "@/utils/travelerValidation";
import { useWindowWidth } from "@/utils/useWindowWidth";

import { styles } from "./TravelerDetails.styles";

const AGE_GROUPS = [
  { value: "adult", label: "Adult" },
  { value: "child", label: "Child (5–12)" },
] as const satisfies readonly { value: AgeGroup; label: string }[];

const SPECIAL_REQUESTS_MAX_LENGTH = 500;

/**
 * Define the props available for the TravelerDetails component.
 */
interface TravelerDetailsProps {
  seats: number;
  /** Rupees, shown in the footer. */
  total: number;
  lead: LeadTraveler;
  guests: readonly Guest[];
  specialRequests: string;
  onChangeLead: (patch: Partial<LeadTraveler>) => void;
  onChangeGuest: (index: number, patch: Partial<Guest>) => void;
  onChangeSpecialRequests: (text: string) => void;
  onBack: () => void;
  /** Called only when every field is valid. */
  onContinue: () => void;
}

/** Two fields side by side on wide screens, stacked on phones. */
function FieldRow({ wide, children }: { wide: boolean; children: ReactNode }) {
  return <View style={wide ? styles.fieldRow : styles.fieldStack}>{children}</View>;
}

export default function TravelerDetails({
  seats,
  total,
  lead,
  guests,
  specialRequests,
  onChangeLead,
  onChangeGuest,
  onChangeSpecialRequests,
  onBack,
  onContinue,
}: TravelerDetailsProps) {
  const width = useWindowWidth();
  const wide = width >= layout.tabletMinWidth;
  const [showErrors, setShowErrors] = useState(false);

  const errors = validateTravelers(lead, guests, phoneCountry);
  const invalid = hasTravelerErrors(errors);
  const visible = showErrors ? errors : { lead: {}, guests: [] };

  const submit = () => {
    if (invalid) {
      setShowErrors(true);
      return;
    }
    onContinue();
  };

  return (
    <BookingScreen
      title="Traveler details"
      step={2}
      onBack={onBack}
      testID="TravelerDetailsTest"
      footer={
        <BookingFooter
          summaryLabel={`${seats} ${seats === 1 ? "seat" : "seats"}`}
          summaryValue={formatInr(total)}
          label="Continue to pay"
          onPress={submit}
          accessibilityHint="Checks the details and continues to payment"
        />
      }
    >
      {showErrors && invalid ? (
        <View style={styles.errorBanner} role="alert" accessibilityLiveRegion="polite">
          <Text style={styles.errorBannerText}>Check the highlighted details to continue.</Text>
        </View>
      ) : null}

      <Panel title="Lead traveler">
        <TextField
          label="Full name"
          value={lead.name}
          onChangeText={(name) => onChangeLead({ name })}
          error={visible.lead.name}
          placeholder="As on your ID"
          autoComplete="name"
          textContentType="name"
          autoCapitalize="words"
          returnKeyType="next"
          testID="LeadName"
        />
        <FieldRow wide={wide}>
          <View style={styles.cell}>
            <TextField
              label="Email"
              value={lead.email}
              onChangeText={(email) => onChangeLead({ email: email.trim() })}
              error={visible.lead.email}
              placeholder="you@example.com"
              keyboardType="email-address"
              inputMode="email"
              autoComplete="email"
              textContentType="emailAddress"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              testID="LeadEmail"
            />
          </View>
          <View style={styles.cell}>
            <PhoneInput
              label="Phone"
              country={phoneCountry}
              value={lead.phone}
              onChangeText={(phone) => onChangeLead({ phone })}
              error={visible.lead.phone}
              testID="LeadPhone"
            />
          </View>
        </FieldRow>
      </Panel>

      {guests.map((guest, i) => (
        <Panel key={i} title={`Guest ${i + 2}`}>
          <FieldRow wide={wide}>
            <View style={styles.cell}>
              <TextField
                label="Full name"
                value={guest.name}
                onChangeText={(name) => onChangeGuest(i, { name })}
                error={visible.guests[i]?.name}
                placeholder="Full name"
                autoComplete="off"
                autoCapitalize="words"
                testID={`GuestName-${i + 2}`}
              />
            </View>
            <View style={styles.cell}>
              <SegmentedControl
                label="Age group"
                options={AGE_GROUPS}
                value={guest.ageGroup}
                onChange={(ageGroup) => onChangeGuest(i, { ageGroup })}
                testID={`GuestAge-${i + 2}`}
              />
            </View>
          </FieldRow>
        </Panel>
      ))}

      <TextField
        label="Special requests"
        value={specialRequests}
        onChangeText={onChangeSpecialRequests}
        placeholder="Meals, accessibility, rooming…"
        multiline
        maxLength={SPECIAL_REQUESTS_MAX_LENGTH}
        testID="SpecialRequests"
      />
    </BookingScreen>
  );
}
