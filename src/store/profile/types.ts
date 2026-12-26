import type { Gender } from "@/utils/authApi";

/** GET /app/v1/me. */
export interface CustomerProfile {
  id: number;
  fullName: string;
  email: string;
  /** `+<dial code>-<number>`, e.g. "+91-9876543210". */
  phoneNumber: string;
  city: string | null;
  gender: Gender | null;
  /** ISO date and time. */
  createdAt: string | null;
}

export interface ProfileState {
  /** null until loaded. Kept while reloading, and when a reload fails. */
  profile: CustomerProfile | null;
  loading: boolean;
  /** Message of the last failed load, ready to show. */
  error: string | null;

  /** Loads the profile unless it is already here or on its way. Never rejects; see `error`. */
  load: () => Promise<void>;
  /** Loads it again, e.g. on pull to refresh. */
  reload: () => Promise<void>;
  /** Forgets the profile, including one still loading. */
  reset: () => void;
}
