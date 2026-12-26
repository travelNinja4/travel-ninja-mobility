import { PlusJakartaSans_400Regular } from "@expo-google-fonts/plus-jakarta-sans/400Regular";
import { PlusJakartaSans_500Medium } from "@expo-google-fonts/plus-jakarta-sans/500Medium";
import { PlusJakartaSans_600SemiBold } from "@expo-google-fonts/plus-jakarta-sans/600SemiBold";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { PlusJakartaSans_800ExtraBold } from "@expo-google-fonts/plus-jakarta-sans/800ExtraBold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

import { tokens } from "@/constants/tokens";
import { textStyles } from "@/constants/typography";
import { rehydrateFavorites } from "@/store/favorites";
import { useSessionStore } from "@/store/session";
import { rehydrateTrips } from "@/store/trips";

const pushedScreenOptions = {
  headerShown: true,
  headerShadowVisible: false,
  headerBackButtonDisplayMode: "minimal",
  headerTintColor: tokens["color-brand"],
  headerStyle: { backgroundColor: tokens["color-bg"] },
  headerTitleStyle: { ...textStyles.topbarTitle, color: tokens["color-text"] },
} as const;

// Keep the native splash up until the fonts and the saved session are ready. Must run at module scope.
SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 300, fade: true });

export default function RootLayout() {
  // Per-weight imports so only the five weights we use are bundled, not the italics.
  const [loaded, error] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const status = useSessionStore((state) => state.status);
  const signingUp = useSessionStore((state) => state.signup !== null);
  const signedIn = status === "signedIn";
  const ready = (loaded || !!error) && status !== "loading";

  // After mount, so the web build's first render matches the server HTML.
  useEffect(() => {
    void rehydrateFavorites();
    void rehydrateTrips();
    void useSessionStore.getState().restore();
  }, []);

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ animation: "none" }} />
      <Stack.Protected guard={!signedIn} redirectTo="/explore">
        <Stack.Screen name="login" options={{ animation: "fade" }} />
        <Stack.Protected guard={signingUp} redirectTo="/login">
          <Stack.Screen name="signup" options={{ animation: "fade" }} />
        </Stack.Protected>
      </Stack.Protected>
      <Stack.Protected guard={signedIn} redirectTo="/login">
        <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
        {/* Full screen, no tab bar: the gallery draws its own back button. */}
        <Stack.Screen name="tours/[id]" />
        {/* Booking steps draw their own top bar so the keyboard handling spans the whole screen. */}
        <Stack.Screen name="book/[id]/index" />
        <Stack.Screen name="book/[id]/travelers" />
        <Stack.Screen name="book/[id]/payment" />
        {/* End of the flow: no swipe back into payment. */}
        <Stack.Screen
          name="book/[id]/confirmed"
          options={{ animation: "fade", gestureEnabled: false }}
        />
        {/* Pushed from the header heart and bell; native header gives a back button everywhere. */}
        <Stack.Screen name="favorites" options={{ ...pushedScreenOptions, title: "Saved tours" }} />
        <Stack.Screen
          name="trips/[reference]"
          options={{ ...pushedScreenOptions, title: "Trip detail" }}
        />
        <Stack.Screen
          name="notifications"
          options={{ ...pushedScreenOptions, title: "Notifications" }}
        />
      </Stack.Protected>
    </Stack>
  );
}
