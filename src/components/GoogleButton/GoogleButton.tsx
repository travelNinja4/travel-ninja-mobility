/**
 * Continue with Google: Google's own button on web, ours on iOS and Android
 *
 * This is the web version; iOS and Android resolve `GoogleButton.native.tsx`.
 *
 * @example
 * ```tsx
 * import GoogleButton from "@/components/GoogleButton";
 *
 * <GoogleButton onIdToken={(idToken) => logIn(idToken)} onError={setError} />
 * ```
 */

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ActivityIndicator, View, type ViewInstance } from "react-native";

import { tokens } from "@/constants/tokens";
import { drawGoogleButton, listenForIdToken } from "@/utils/googleIdentity";

import { styles } from "./GoogleButton.styles";
import type { GoogleButtonProps } from "./GoogleButton.types";

export default function GoogleButton({
  onIdToken,
  onError,
  disabled = false,
  loading = false,
}: GoogleButtonProps) {
  // On web a View's ref is its HTML element.
  const slot = useRef<ViewInstance>(null);
  const [width, setWidth] = useState(0);
  const inactive = disabled || loading;

  const receive = useEffectEvent((idToken: string) => {
    if (!inactive) onIdToken(idToken);
  });
  const fail = useEffectEvent((error: Error) => onError(error.message));

  useEffect(() => listenForIdToken((idToken) => receive(idToken)), []);

  // Google's button has a fixed width, so it is drawn again when the space changes.
  useEffect(() => {
    const element = slot.current as unknown as HTMLElement | null;
    if (!element || width === 0) return;
    drawGoogleButton(element, width).catch((error: Error) => fail(error));
  }, [width]);

  return (
    <View
      style={styles.container}
      onLayout={({ nativeEvent }) => setWidth(Math.floor(nativeEvent.layout.width))}
      testID="GoogleButton"
    >
      <View ref={slot} style={[styles.slot, inactive && styles.inactive]} />
      {loading ? (
        <ActivityIndicator
          style={styles.spinner}
          color={tokens["color-brand"]}
          testID="GoogleButton-spinner"
        />
      ) : null}
    </View>
  );
}
