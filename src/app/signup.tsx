import { router } from "expo-router";

import SignUp from "@/components/SignUp";
import { useSessionStore } from "@/store/session";
import { registerCustomer, type SignupDetails } from "@/utils/authApi";

export default function SignUpScreen() {
  const signup = useSessionStore((state) => state.signup);
  const googleSignup = useSessionStore((state) => state.googleSignup);
  const signIn = useSessionStore((state) => state.signIn);
  const cancelSignup = useSessionStore((state) => state.cancelSignup);

  // Cleared just before the root layout's guard removes this screen.
  if (!signup) return null;

  const createAccount = async (details: SignupDetails) => {
    await signIn(await registerCustomer(signup.token, details));
    router.replace("/explore");
  };

  return (
    <SignUp
      phoneNumber={signup.phoneNumber}
      initialDetails={{
        fullName: googleSignup?.fullName ?? "",
        email: googleSignup?.email ?? "",
      }}
      onSubmit={createAccount}
      onRestart={cancelSignup}
    />
  );
}
