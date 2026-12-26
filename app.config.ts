import type { ConfigContext, ExpoConfig } from "expo/config";

// https://docs.expo.dev/workflow/configuration/
const BUNDLE_IDENTIFIER = "com.travelninja.app";

// Filled in from `eas init` (expo.dev → project → Project ID). Required for EAS Build/Update.
const EAS_PROJECT_ID = "";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "Travel Ninja",
  slug: "travel-ninja-mobility",
  version: "1.0.0",
  // https://docs.expo.dev/eas-update/runtime-versions/
  runtimeVersion: { policy: "fingerprint" },
  ...(EAS_PROJECT_ID
    ? {
        updates: { url: `https://u.expo.dev/${EAS_PROJECT_ID}` },
        extra: { eas: { projectId: EAS_PROJECT_ID } },
      }
    : {}),
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "travelninja",
  userInterfaceStyle: "automatic",
  ios: {
    bundleIdentifier: BUNDLE_IDENTIFIER,
    icon: "./assets/expo.icon",
  },
  android: {
    package: BUNDLE_IDENTIFIER,
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    output: "server",
    favicon: "./assets/images/favicon.png",
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    [
      "expo-splash-screen",
      {
        // tokens["color-brand-deep"]: the first stop of the in-app splash gradient,
        // so the native → JS hand-off is seamless. Plain color until a
        // brand-mark PNG exists; the default Expo icon would flash otherwise.
        backgroundColor: "#163b2d",
        dark: { backgroundColor: "#163b2d" },
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
});
