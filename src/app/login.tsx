import { router } from "expo-router";

import Login from "@/components/Login";
import { phoneCountry } from "@/constants/phoneCountry";
import { useSessionStore } from "@/store/session";
import { loginWithGoogle, sendLoginOtp, verifyLoginOtp } from "@/utils/authApi";
import { toApiPhoneNumber } from "@/utils/phoneNumber";

const sendOtp = (digits: string) => sendLoginOtp(toApiPhoneNumber(digits, phoneCountry));

// replace, not push: back shouldn't return to login or its open code modal.
const verifyOtp = async (digits: string, code: string) => {
  const { signIn, startSignup, googleSignup } = useSessionStore.getState();
  const result = await verifyLoginOtp(
    toApiPhoneNumber(digits, phoneCountry),
    code,
    googleSignup?.token,
  );

  if ("signup" in result) {
    startSignup(result.signup);
    router.replace("/signup");
    return;
  }
  await signIn(result.session);
  router.replace("/explore");
};

const continueWithGoogle = async (idToken: string) => {
  const result = await loginWithGoogle(idToken);
  const { signIn, startGoogleSignup } = useSessionStore.getState();

  // Accounts need a verified mobile number, so a new Google user enters one next.
  if ("googleSignup" in result) {
    startGoogleSignup(result.googleSignup);
    return;
  }
  await signIn(result.session);
  router.replace("/explore");
};

export default function LoginScreen() {
  const googleSignup = useSessionStore((state) => state.googleSignup);
  const cancelGoogleSignup = useSessionStore((state) => state.cancelGoogleSignup);

  return (
    <Login
      onSendOtp={sendOtp}
      onVerifyOtp={verifyOtp}
      onGoogleIdToken={continueWithGoogle}
      googleAccount={googleSignup}
      onCancelGoogle={cancelGoogleSignup}
    />
  );
}
