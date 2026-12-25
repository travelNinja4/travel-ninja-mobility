/**
 * iOS and Android version of `sessionTokens.ts`: the refresh token is encrypted on
 * the device by expo-secure-store (Keychain / Keystore)
 *
 * The access token stays in memory. It lasts minutes, so by the next launch it has
 * usually expired and a refresh is needed anyway.
 */

import * as SecureStore from "expo-secure-store";

import type { AuthSession } from "@/utils/authApi";
import { getDeviceStorage } from "@/utils/deviceStorage";

const REFRESH_TOKEN_KEY = "travelninja.refreshToken";
const INSTALLED_KEY = "travelninja.installed";

let accessToken: string | null = null;

export const hasSavedSession = async (): Promise<boolean> => {
  // The iOS Keychain can outlive the app; app storage doesn't. No marker means a
  // fresh install, which must not inherit the previous one's login.
  const storage = getDeviceStorage();
  if (!storage.getItem(INSTALLED_KEY)) {
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    storage.setItem(INSTALLED_KEY, "1");
    return false;
  }
  return (await SecureStore.getItemAsync(REFRESH_TOKEN_KEY)) !== null;
};

export const saveSession = async (session: AuthSession): Promise<void> => {
  if (!session.access_token || !session.refresh_token) {
    throw new Error("We couldn't sign you in. Please try again.");
  }
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, session.refresh_token);
  accessToken = session.access_token;
};

export const clearSession = async (): Promise<void> => {
  accessToken = null;
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
};

/** Whether forgetting the session here really ends it. */
export const canClearLocally = (): boolean => true;

export const authHeaders = (): Record<string, string> =>
  accessToken ? { Authorization: `Bearer ${accessToken}` } : {};

/** Body for the refresh and logout endpoints. */
export const refreshBody = async (): Promise<{ refresh_token: string } | undefined> => {
  const token = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  return token ? { refresh_token: token } : undefined;
};

/** One app, one process: the shared promise in `authRequest.ts` is lock enough. */
export const withRefreshLock = <T>(task: () => Promise<T>): Promise<T> => task();
