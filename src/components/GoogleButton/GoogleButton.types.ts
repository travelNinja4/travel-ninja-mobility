/**
 * Define the props available for the GoogleButton component.
 */
export interface GoogleButtonProps {
  /** Receives Google's ID token, for the API to check. */
  onIdToken: (idToken: string) => void;
  /** Receives a user-facing message when Google sign-in can't start. */
  onError: (message: string) => void;
  disabled?: boolean;
  /** Shows a spinner while the login is being completed. */
  loading?: boolean;
}
