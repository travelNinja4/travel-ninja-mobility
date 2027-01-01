/**
 * Google's sign-in script for the web: loads it once and draws its button
 *
 * Google only hands out ID tokens through a button it draws itself, so the page can't
 * use its own. Browser code; iOS and Android never load it.
 * https://developers.google.com/identity/gsi/web/reference/js-reference
 */

import { env } from "@/constants/env";

const SCRIPT_URL = "https://accounts.google.com/gsi/client";
/** Google's limit for the button. */
const MAX_WIDTH = 400;

interface GoogleId {
  initialize: (options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
  }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, string | number>) => void;
}

type IdTokenHandler = (idToken: string) => void;

let loading: Promise<GoogleId> | null = null;
let onIdToken: IdTokenHandler | null = null;

const loadGoogle = (): Promise<GoogleId> => {
  loading ??= new Promise<GoogleId>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      const { id } = (globalThis as unknown as { google: { accounts: { id: GoogleId } } }).google
        .accounts;
      // Google keeps only the last call's options, so this runs once and the handler can change.
      id.initialize({
        client_id: env.googleWebClientId,
        callback: ({ credential }) => onIdToken?.(credential),
      });
      resolve(id);
    };
    script.onerror = () => {
      script.remove();
      // Lets the next visit to the page try again.
      loading = null;
      reject(new Error("Couldn't load Google sign-in. Check your connection or ad blocker."));
    };
    document.head.appendChild(script);
  });
  return loading;
};

/** Sends ID tokens to `handler` until the returned function is called. */
export const listenForIdToken = (handler: IdTokenHandler): (() => void) => {
  onIdToken = handler;
  return () => {
    if (onIdToken === handler) onIdToken = null;
  };
};

/** Draws Google's button in `parent`, replacing an earlier one. Rejects if Google can't be loaded. */
export const drawGoogleButton = async (parent: HTMLElement, width: number): Promise<void> => {
  const google = await loadGoogle();
  // The page may have moved on while the script loaded.
  if (!parent.isConnected) return;
  parent.replaceChildren();
  google.renderButton(parent, {
    type: "standard",
    theme: "outline",
    size: "large",
    text: "continue_with",
    shape: "rectangular",
    logo_alignment: "center",
    width: Math.min(MAX_WIDTH, Math.floor(width)),
  });
};
