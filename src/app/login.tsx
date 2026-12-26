import { router } from "expo-router";

import Login from "@/components/Login";
import { phoneCountry } from "@/constants/phoneCountry";
import { useSessionStore } from "@/store/session";
import { sendLoginOtp, verifyLoginOtp } from "@/utils/authApi";
import { toApiPhoneNumber } from "@/utils/phoneNumber";

const sendOtp = (digits: string) => sendLoginOtp(toApiPhoneNumber(digits, phoneCountry));

// replace, not push: back shouldn't return to login or its open code modal.
const verifyOtp = async (digits: string, code: string) => {
  const result = await verifyLoginOtp(toApiPhoneNumber(digits, phoneCountry), code);
  const { signIn, startSignup } = useSessionStore.getState();

  if ("signup" in result) {
    startSignup(result.signup);
    router.replace("/signup");
    return;
  }
  await signIn(result.session);
  router.replace("/explore");
};

// TODO: Google OAuth via expo-auth-session once client IDs and an API endpoint exist.
const continueWithGoogle = async () => {
  throw new Error("Google sign-in isn't available yet. Please use your mobile number.");
};

export default function LoginScreen() {
  return (
    <Login onSendOtp={sendOtp} onVerifyOtp={verifyOtp} onContinueWithGoogle={continueWithGoogle} />
  );
}
