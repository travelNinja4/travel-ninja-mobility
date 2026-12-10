/**
 * Sign-in screen: hero photo, mobile-number entry and Continue with Google
 *
 * Owns the form state and the in-flight state of each option; the actual auth
 * calls are passed in, so the screen stays free of provider SDKs.
 *
 * @example
 * ```tsx
 * import Login from "@/components/Login";
 *
 * export default function Screen() {
 *   return (
 *     <Login
 *       onContinueWithPhone={(phone) => requestOtp(phone)}
 *       onContinueWithGoogle={() => signInWithGoogle()}
 *     />
 *   );
 * }
 * ```
 */

import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { KeyboardAvoidingView, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "@/components/Button";
import Divider from "@/components/Divider";
import HeroMedia from "@/components/HeroMedia";
import PhoneInput from "@/components/PhoneInput";
import { phoneCountry } from "@/constants/phoneCountry";
import { tokens } from "@/constants/tokens";
import { isValidPhoneNumber, toE164 } from "@/utils/phoneNumber";

import { HERO_MAX_HEIGHT, HERO_MIN_HEIGHT, HERO_RATIO, styles } from "./Login.styles";

const HERO_IMAGE = {
  uri: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80",
};
const googleLogo = require("@/assets/images/google-g.svg");

type PendingAction = "phone" | "google" | null;

/**
 * Define the props available for the Login component.
 */
interface LoginProps {
  /** Receives the number in E.164 form, e.g. "+919876543210". */
  onContinueWithPhone: (phone: string) => void | Promise<void>;
  onContinueWithGoogle: () => void | Promise<void>;
}

export default function Login({ onContinueWithPhone, onContinueWithGoogle }: LoginProps) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState("");
  const [pending, setPending] = useState<PendingAction>(null);

  const heroHeight = Math.min(HERO_MAX_HEIGHT, Math.max(HERO_MIN_HEIGHT, height * HERO_RATIO));
  const phoneValid = isValidPhoneNumber(phone, phoneCountry);
  // Only flag once the number is complete, so the user isn't scolded mid-typing.
  const phoneError =
    phone.length === phoneCountry.nationalLength && !phoneValid
      ? `Enter a valid ${phoneCountry.nationalLength}-digit mobile number`
      : undefined;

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
    void run("phone", () => onContinueWithPhone(toE164(phone, phoneCountry)));
  };

  const continueWithGoogle = () => {
    void run("google", onContinueWithGoogle);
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
              Log in or sign up
            </Text>
            <Text style={styles.lead}>Use your mobile number or Google account to continue.</Text>
          </View>

          <PhoneInput
            country={phoneCountry}
            value={phone}
            onChangeText={setPhone}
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

          <Divider label="or" />

          <Button
            variant="secondary"
            label="Continue with Google"
            onPress={continueWithGoogle}
            disabled={pending === "phone"}
            loading={pending === "google"}
            leftIcon={<Image source={googleLogo} style={styles.googleIcon} accessible={false} />}
            testID="LoginGoogle"
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
