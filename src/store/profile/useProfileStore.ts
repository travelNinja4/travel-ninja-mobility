/**
 * The signed-in customer's account details, loaded once and shared by every screen that needs them
 *
 * In memory only: these are personal details, and the API has the current ones.
 * The session store resets it whenever the session ends.
 */

import { create } from "zustand";

import { authRequest } from "@/utils/authRequest";
import { errorMessage } from "@/utils/errorMessage";

import type { CustomerProfile, ProfileState } from "./types";

const initialState = {
  profile: null,
  loading: false,
  error: null,
} satisfies Partial<ProfileState>;

let inFlight: Promise<void> | null = null;

export const useProfileStore = create<ProfileState>((set, get) => ({
  ...initialState,

  load: async () => {
    if (!get().profile) await get().reload();
  },

  reload: () => {
    if (inFlight) return inFlight;

    // A reset while this runs (logging out) must not be undone by its answer.
    const finish = (patch: Partial<ProfileState>) => {
      if (inFlight !== request) return;
      inFlight = null;
      set({ loading: false, ...patch });
    };
    set({ loading: true, error: null });
    const request: Promise<void> = authRequest<CustomerProfile>("/app/v1/me").then(
      (profile) => finish({ profile }),
      (error: unknown) => finish({ error: errorMessage(error) }),
    );
    inFlight = request;
    return request;
  },

  reset: () => {
    inFlight = null;
    set(initialState);
  },
}));
