/**
 * Continue with Google on iOS and Android; web resolves `GoogleButton.tsx`
 */

import { Image } from "expo-image";

import Button from "@/components/Button";

import { styles } from "./GoogleButton.styles";
import type { GoogleButtonProps } from "./GoogleButton.types";

const googleLogo = require("@/assets/images/google-g.svg");

export default function GoogleButton({ onError, disabled, loading }: GoogleButtonProps) {
  // TODO: native Google sign-in, once the iOS and Android OAuth clients exist.
  const press = () =>
    onError("Google sign-in isn't available in the app yet. Please use your mobile number.");

  return (
    <Button
      variant="secondary"
      label="Continue with Google"
      onPress={press}
      disabled={disabled}
      loading={loading}
      leftIcon={<Image source={googleLogo} style={styles.icon} accessible={false} />}
      testID="GoogleButton"
    />
  );
}
