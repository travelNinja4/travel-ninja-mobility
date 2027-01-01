/**
 * New customer sign-up form: name, email, locked mobile number, gender and city
 *
 * Shown after a new number is verified. Fields stack on phones and pair up in a
 * centred card on tablets and desktop. Errors appear after the first Continue,
 * then update live as the user fixes them.
 *
 * @example
 * ```tsx
 * import SignUp from "@/components/SignUp";
 *
 * <SignUp
 *   phoneNumber="+91-9876543210"
 *   onSubmit={(details) => createAccount(details)}
 *   onRestart={backToLogin}
 * />
 * ```
 */

import { StatusBar } from "expo-status-bar";
import { type ReactNode, useRef, useState } from "react";
import { KeyboardAvoidingView, ScrollView, Text, type TextInputInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "@/components/Button";
import Panel from "@/components/Panel";
import SegmentedControl from "@/components/SegmentedControl";
import TextField from "@/components/TextField";
import { genderOptions } from "@/constants/genderOptions";
import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import { ApiError } from "@/utils/apiClient";
import type { SignupDetails } from "@/utils/authApi";
import { errorMessage } from "@/utils/errorMessage";
import { type SignupForm, signupLimits, validateSignup } from "@/utils/signupValidation";
import { useWindowWidth } from "@/utils/useWindowWidth";

import { styles } from "./SignUp.styles";

const EMPTY_FORM: SignupForm = { fullName: "", email: "", gender: null, city: "" };

/** API errors no edit to the form can fix: the number has to be verified again. */
const NEEDS_RESTART = ["INVALID_SIGNUP_TOKEN", "ACCOUNT_EXISTS", "GOOGLE_ALREADY_LINKED"];

/**
 * Define the props available for the SignUp component.
 */
interface SignUpProps {
  /** The verified number in the API's form, e.g. "+91-9876543210". Shown, not editable. */
  phoneNumber: string;
  /** Fills the form in at first, e.g. from a Google account. Still editable. */
  initialDetails?: Partial<Pick<SignupForm, "fullName" | "email">>;
  /** Receives trimmed, valid details. Reject with a user-facing message to show it. */
  onSubmit: (details: SignupDetails) => Promise<void>;
  /** Leaves the form to log in with a number again. */
  onRestart: () => void;
}

export default function SignUp({ phoneNumber, initialDetails, onSubmit, onRestart }: SignUpProps) {
  const insets = useSafeAreaInsets();
  const wide = useWindowWidth() >= layout.tabletMinWidth;
  const nameRef = useRef<TextInputInstance>(null);
  const emailRef = useRef<TextInputInstance>(null);
  const cityRef = useRef<TextInputInstance>(null);

  const [form, setForm] = useState<SignupForm>({ ...EMPTY_FORM, ...initialDetails });
  const [showErrors, setShowErrors] = useState(false);
  const [pending, setPending] = useState(false);
  const [submitError, setSubmitError] = useState<{ message: string; code?: string }>();

  const result = validateSignup(form);
  const errors = showErrors && "errors" in result ? result.errors : {};
  const emailTaken = submitError?.code === "EMAIL_EXISTS";
  const needsRestart = !!submitError?.code && NEEDS_RESTART.includes(submitError.code);

  const update = (patch: Partial<SignupForm>) => {
    setForm((current) => ({ ...current, ...patch }));
    // Editing can't fix an expired verification, so keep that message up.
    if (!needsRestart) setSubmitError(undefined);
  };

  const submit = async () => {
    if (pending || needsRestart) return;
    if ("errors" in result) {
      setShowErrors(true);
      if (result.errors.fullName) nameRef.current?.focus();
      else if (result.errors.email) emailRef.current?.focus();
      else if (result.errors.city && !result.errors.gender) cityRef.current?.focus();
      return;
    }
    setPending(true);
    setSubmitError(undefined);
    try {
      await onSubmit(result.details);
    } catch (error) {
      setSubmitError({
        message: errorMessage(error),
        code: error instanceof ApiError ? error.code : undefined,
      });
    } finally {
      setPending(false);
    }
  };

  /** Two fields side by side on wide screens, stacked on phones. */
  const pair = (first: ReactNode, second: ReactNode) => (
    <View style={wide ? styles.row : styles.stack}>
      <View style={wide && styles.cell}>{first}</View>
      <View style={wide && styles.cell}>{second}</View>
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.root} behavior="padding" testID="SignUpTest">
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          wide && styles.scrollWide,
          {
            paddingTop: insets.top + tokens["space-6"],
            paddingBottom: insets.bottom + tokens["space-6"],
          },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.column}>
          <View style={styles.intro}>
            <Text style={styles.title} accessibilityRole="header">
              Tell us about you
            </Text>
            <Text style={styles.lead}>Add a few details to finish creating your account.</Text>
          </View>

          <Panel style={wide && styles.panelWide}>
            <TextField
              ref={nameRef}
              label="Full name"
              value={form.fullName}
              onChangeText={(fullName) => update({ fullName })}
              error={errors.fullName}
              editable={!pending}
              placeholder="Enter your full name"
              maxLength={signupLimits.nameMax}
              autoComplete="name"
              textContentType="name"
              autoCapitalize="words"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => emailRef.current?.focus()}
              testID="SignUpName"
            />
            {pair(
              <TextField
                ref={emailRef}
                label="Email"
                value={form.email}
                onChangeText={(email) => update({ email })}
                error={errors.email ?? (emailTaken ? submitError.message : undefined)}
                editable={!pending}
                placeholder="you@example.com"
                maxLength={signupLimits.emailMax}
                keyboardType="email-address"
                inputMode="email"
                autoComplete="email"
                textContentType="emailAddress"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => cityRef.current?.focus()}
                testID="SignUpEmail"
              />,
              <TextField
                label="Mobile number"
                value={phoneNumber.replace("-", " ")}
                editable={false}
                accessibilityHint="Verified, can't be changed here"
                testID="SignUpPhone"
              />,
            )}
            {pair(
              <SegmentedControl
                label="Gender"
                options={genderOptions}
                value={form.gender}
                onChange={(gender) => update({ gender })}
                error={errors.gender}
                disabled={pending}
                testID="SignUpGender"
              />,
              <TextField
                ref={cityRef}
                label="City"
                value={form.city}
                onChangeText={(city) => update({ city })}
                error={errors.city}
                editable={!pending}
                placeholder="Enter your city"
                maxLength={signupLimits.cityMax}
                autoComplete="postal-address-locality"
                textContentType="addressCity"
                autoCapitalize="words"
                returnKeyType="done"
                onSubmitEditing={() => void submit()}
                testID="SignUpCity"
              />,
            )}
          </Panel>

          {submitError && !emailTaken ? (
            <View style={styles.banner} role="alert" accessibilityLiveRegion="polite">
              <Text style={styles.bannerText}>{submitError.message}</Text>
            </View>
          ) : null}

          <View style={styles.actions}>
            {needsRestart ? (
              <Button label="Back to login" onPress={onRestart} testID="SignUpRestart" />
            ) : (
              <>
                <Button
                  label="Continue"
                  onPress={() => void submit()}
                  loading={pending}
                  accessibilityHint="Creates your account"
                  testID="SignUpContinue"
                />
                <Button
                  variant="ghost"
                  label="Use a different number"
                  onPress={onRestart}
                  disabled={pending}
                  testID="SignUpRestart"
                />
              </>
            )}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
