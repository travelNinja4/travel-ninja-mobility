/**
 * Login session: whether someone is logged in, who they are, and a sign-up in progress
 *
 * Holds no tokens; those live in `sessionTokens`, so they never end up in React
 * state or a persisted store. The root layout picks screens from `status`.
 */

import { create } from "zustand";

import { useBookingStore } from "@/store/booking";
import { useFavoritesStore } from "@/store/favorites";
import { useProfileStore } from "@/store/profile";
import { useTripsStore } from "@/store/trips";
import { apiRequest } from "@/utils/apiClient";
import { refreshSession, setSessionEndedHandler, settleRefresh } from "@/utils/authRequest";
import {
  canClearLocally,
  clearSession,
  hasSavedSession,
  refreshBody,
  saveSession,
} from "@/utils/sessionTokens";

import type { SessionState } from "./types";

const signedOut = {
  status: "signedOut",
  user: null,
  signup: null,
  googleSignup: null,
} satisfies Partial<SessionState>;

export const useSessionStore = create<SessionState>((set) => ({
  ...signedOut,
  status: "loading",

  restore: async () => {
    // Unreadable storage counts as signed out; the user can always log in again.
    if (!(await hasSavedSession().catch(() => false))) {
      set(signedOut);
      return;
    }
    // Open the app without waiting: the API can take a minute to wake, and
    // authRequest holds other requests until this refresh is done.
    const refresh = refreshSession();
    set({ status: "signedIn" });
    try {
      const { user } = await refresh;
      set({ user });
    } catch {
      // A 401 has already signed the user out; anything else keeps them signed in.
    }
  },

  startSignup: (signup) => set({ signup }),

  cancelSignup: () => set({ signup: null }),

  startGoogleSignup: (googleSignup) => set({ googleSignup }),

  cancelGoogleSignup: () => set({ googleSignup: null }),

  signIn: async (session) => {
    await saveSession(session);
    set({ status: "signedIn", user: session.user, signup: null, googleSignup: null });
  },

  signOut: async () => {
    await settleRefresh();
    try {
      await apiRequest("/app/v1/auth/logout", { method: "POST", body: await refreshBody() });
    } catch (error) {
      if (!canClearLocally()) throw error;
    }
    await clearSession();
    set(signedOut);
    useProfileStore.getState().reset();
    // Don't show one person's bookings to the next person who logs in here.
    useBookingStore.getState().reset();
    useFavoritesStore.getState().reset();
    useTripsStore.getState().reset();
  },
}));

setSessionEndedHandler(async () => {
  await clearSession();
  useSessionStore.setState(signedOut);
  useProfileStore.getState().reset();
  useTripsStore.getState().reset();
});
