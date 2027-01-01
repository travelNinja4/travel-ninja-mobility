import type { AuthSession, GoogleSignup, PendingSignup, SessionUser } from "@/utils/authApi";

export interface SessionState {
  /** "loading" until the device has been checked for a saved session. */
  status: "loading" | "signedIn" | "signedOut";
  /** null while signed out, and just after launch until the session is refreshed. */
  user: SessionUser | null;
  /** Set between verifying a new number and creating its account. In memory only. */
  signup: PendingSignup | null;
  /** Set between a first Google login and verifying a mobile number for it. In memory only. */
  googleSignup: GoogleSignup | null;

  /** Picks up a saved session. Call once, after the first render. */
  restore: () => Promise<void>;
  startSignup: (signup: PendingSignup) => void;
  cancelSignup: () => void;
  startGoogleSignup: (googleSignup: GoogleSignup) => void;
  cancelGoogleSignup: () => void;
  /** Saves the session and marks the user signed in. */
  signIn: (session: AuthSession) => Promise<void>;
  /** Ends the session and clears the user's data from the device. Rejects if it couldn't. */
  signOut: () => Promise<void>;
}
