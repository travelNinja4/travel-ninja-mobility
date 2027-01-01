// EXPO_PUBLIC_* values must be read with static dot access so Metro can inline them.
// https://docs.expo.dev/guides/environment-variables/

type AppEnv = "development" | "preview" | "production";

export const env = {
  appEnv: (process.env.EXPO_PUBLIC_APP_ENV ?? "development") as AppEnv,
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000",
  /** Public: names this app to Google. The API accepts ID tokens made for it. */
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? "",
};
