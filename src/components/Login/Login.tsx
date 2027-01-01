/**
 * Sign-in screen: hero photo, mobile-number entry and Continue with Google
 *
 * Owns the form state, the in-flight state of each option and the OTP modal;
 * the actual auth calls are passed in, so the screen stays free of API and
 * provider code. Passed-in calls reject with a user-facing message, which is
 * shown under the number (send), in the modal (verify, resend) or under the Google button.
 *
 * @example
 * ```tsx
 * import Login from "@/components/Login";
 *
 * export default function Screen() {
 *   return (
 *     <Login
 *       onSendOtp={(digits) => sendLoginOtp(toApiPhoneNumber(digits, phoneCountry))}
 *       onVerifyOtp={(digits, code) => verifyLoginOtp(digits, code)}
 *       onGoogleIdToken={(idToken) => loginWithGoogle(idToken)}
 *       onCancelGoogle={forgetGoogleAccount}
 *     />
 *   );
 * }
 * ```
 */

import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { KeyboardAvoidingView, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "@/components/Button";
import Divider from "@/components/Divider";
import GoogleButton from "@/components/GoogleButton";
import HeroMedia from "@/components/HeroMedia";
import OtpModal from "@/components/OtpModal";
import PhoneInput from "@/components/PhoneInput";
import { phoneCountry } from "@/constants/phoneCountry";
import { tokens } from "@/constants/tokens";
import { ApiError } from "@/utils/apiClient";
import { errorMessage } from "@/utils/errorMessage";
import { formatPhoneNumber, isValidPhoneNumber } from "@/utils/phoneNumber";

import { HERO_MAX_HEIGHT, HERO_MIN_HEIGHT, HERO_RATIO, styles } from "./Login.styles";

const HERO_IMAGE = {
  uri: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80",
};

type PendingAction = "phone" | "google" | null;

/**
 * Define the props available for the Login component.
 */
interface LoginProps {
  /**
   * Sends a login code. Receives national digits for `phoneCountry`, e.g. "9876543210".
   * Also called by "Resend code". Resolving opens the code modal.
   */
  onSendOtp: (digits: string) => Promise<void>;
  /** Checks the code for that number; resolve once signed in or moved on to sign-up. */
  onVerifyOtp: (digits: string, code: string) => Promise<void>;
  /** Logs in with Google's ID token; resolve once signed in or `googleAccount` is set. */
  onGoogleIdToken: (idToken: string) => Promise<void>;
  /** A Google account that still needs a mobile number. Replaces the Google button. */
  googleAccount?: { email: string | null } | null;
  /** Goes back to choosing how to log in. */
  onCancelGoogle: () => void;
}

export default function Login({
  onSendOtp,
  onVerifyOtp,
  onGoogleIdToken,
  googleAccount,
  onCancelGoogle,
}: LoginProps) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState("");
  const [pending, setPending] = useState<PendingAction>(null);
  const [sendError, setSendError] = useState<string>();
  const [googleError, setGoogleError] = useState<string>();
  /** The number the open modal's code went to; null while the modal is closed. */
  const [otpPhone, setOtpPhone] = useState<string | null>(null);
  /** Seconds left on the API's resend cooldown, when the modal opens on an earlier code. */
  const [resendIn, setResendIn] = useState<number>();

  const heroHeight = Math.min(HERO_MAX_HEIGHT, Math.max(HERO_MIN_HEIGHT, height * HERO_RATIO));
  const phoneValid = isValidPhoneNumber(phone, phoneCountry);
  // Only flag once the number is complete, so the user isn't scolded mid-typing.
  const phoneError =
    phone.length === phoneCountry.nationalLength && !phoneValid
      ? `Enter a valid ${phoneCountry.nationalLength}-digit mobile number`
      : sendError;

  const changePhone = (digits: string) => {
    setPhone(digits);
    setSendError(undefined);
  };

  const run = async (action: Exclude<PendingAction, null>, task: () => void | Promise<void>) => {
    if (pending) return;
    setPending(action);
    try {
      await task();
    } finally {
      setPending(null);
    }
  };

  // Fire-and-forget: the button reflects progress through `pending`, not the returned promise.
  const submitPhone = () => {
    if (!phoneValid) return;
    void run("phone", async () => {
      setSendError(undefined);
      try {
        await onSendOtp(phone);
        setResendIn(undefined);
        setOtpPhone(phone);
      } catch (error) {
        // This number was sent a code moments ago, so let the user enter that one.
        if (error instanceof ApiError && error.code === "OTP_RESEND_COOLDOWN") {
          setResendIn(error.retryAfter);
          setOtpPhone(phone);
        } else {
          setSendError(errorMessage(error));
        }
      }
    });
  };

  const continueWithGoogle = (idToken: string) => {
    void run("google", async () => {
      setGoogleError(undefined);
      try {
        await onGoogleIdToken(idToken);
      } catch (error) {
        setGoogleError(errorMessage(error));
      }
    });
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior="padding" testID="LoginTest">
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + tokens["space-6"] },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <HeroMedia
          source={HERO_IMAGE}
          eyebrow="TravelNinja"
          title="Tours from trusted agencies, in one place"
          height={heroHeight}
        />

        <View style={styles.content}>
          <View style={styles.intro}>
            <Text style={styles.title} accessibilityRole="header">
              {googleAccount ? "Verify your mobile number" : "Log in or sign up"}
            </Text>
            <Text style={styles.lead}>
              {googleAccount
                ? `One last step to continue with ${googleAccount.email ?? "Google"}.`
                : "Use your mobile number or Google account to continue."}
            </Text>
          </View>

          <PhoneInput
            country={phoneCountry}
            value={phone}
            onChangeText={changePhone}
            error={phoneError}
            onSubmitEditing={submitPhone}
            editable={pending === null}
          />

          <Button
            label="Continue"
            onPress={submitPhone}
            disabled={!phoneValid || pending === "google"}
            loading={pending === "phone"}
            accessibilityHint="Sends a verification code to this number"
            testID="LoginContinue"
          />

          {googleAccount ? (
            <Button
              variant="ghost"
              label="Log in another way"
              onPress={onCancelGoogle}
              disabled={pending !== null}
              testID="LoginCancelGoogle"
            />
          ) : (
            <>
              <Divider label="or" />
              <GoogleButton
                onIdToken={continueWithGoogle}
                onError={setGoogleError}
                disabled={pending === "phone"}
                loading={pending === "google"}
              />
              {googleError ? (
                <Text style={styles.error} role="alert" accessibilityLiveRegion="polite">
                  {googleError}
                </Text>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>

      <OtpModal
        visible={otpPhone !== null}
        phoneLabel={otpPhone ? formatPhoneNumber(otpPhone, phoneCountry) : ""}
        resendIn={resendIn}
        onVerify={(code) => onVerifyOtp(otpPhone ?? phone, code)}
        onResend={() => onSendOtp(otpPhone ?? phone)}
        onClose={() => setOtpPhone(null)}
        testID="LoginOtp"
      />
    </KeyboardAvoidingView>
  );
}
