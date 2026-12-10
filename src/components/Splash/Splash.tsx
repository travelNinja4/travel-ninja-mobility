/**
 * Branded launch screen shown after the native splash: brand gradient, map mark,
 * app name and tagline. Tapping it or waiting it out continues to sign in.
 *
 * @example
 * ```tsx
 * import Splash from "@/components/Splash";
 *
 * export default function Screen() {
 *   return <Splash onContinue={() => router.replace("/login")} />;
 * }
 * ```
 */

import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef } from "react";
import { Pressable, Text } from "react-native";
import Animated, { Easing, FadeIn, FadeInDown } from "react-native-reanimated";

import { tokens } from "@/constants/tokens";

import { MARK_ICON_SIZE, styles } from "./Splash.styles";

const ease = Easing.bezier(...tokens.ease);
const ENTER_DURATION = 520;
const STAGGER = 90;

/**
 * Define the props available for the Splash component.
 */
interface SplashProps {
  /** Called once, on tap or when the auto-advance timer fires. */
  onContinue: () => void;
  /** Milliseconds before continuing on its own. Pass 0 to wait for a tap. */
  autoAdvanceMs?: number;
}

export default function Splash({ onContinue, autoAdvanceMs = 1800 }: SplashProps) {
  const continued = useRef(false);

  const handleContinue = () => {
    if (continued.current) return;
    continued.current = true;
    onContinue();
  };

  useEffect(() => {
    if (autoAdvanceMs <= 0) return;
    const timer = setTimeout(handleContinue, autoAdvanceMs);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoAdvanceMs]);

  return (
    <Pressable
      style={styles.container}
      onPress={handleContinue}
      accessibilityRole="button"
      accessibilityLabel="TravelNinja. Find curated tours. Book in minutes."
      accessibilityHint="Continues to sign in"
      testID="SplashTest"
    >
      <StatusBar style="light" />

      <Animated.View style={styles.mark} entering={FadeIn.duration(ENTER_DURATION).easing(ease)}>
        <SymbolView
          name={{ ios: "map", android: "map", web: "map" }}
          size={MARK_ICON_SIZE}
          tintColor={tokens["color-text-on-media"]}
          weight="medium"
        />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(STAGGER).duration(ENTER_DURATION).easing(ease)}>
        <Text style={styles.title}>TravelNinja</Text>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(STAGGER * 2)
          .duration(ENTER_DURATION)
          .easing(ease)}
      >
        <Text style={styles.tagline}>Find curated tours. Book in minutes.</Text>
      </Animated.View>
    </Pressable>
  );
}
