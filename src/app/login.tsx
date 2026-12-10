import { router } from "expo-router";

import Login from "@/components/Login";

// TEMP: both options go straight to the tabs until OTP and Google sign-in exist.
// replace, not push: back from the tabs shouldn't return to login.
const enterApp = () => router.replace("/explore");

export default function LoginScreen() {
  return (
    <Login
      // TODO: request an OTP for `phone` and push the verification screen.
      onContinueWithPhone={enterApp}
      // TODO: Google OAuth via expo-auth-session once client IDs exist.
      onContinueWithGoogle={enterApp}
    />
  );
}
