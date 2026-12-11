/**
 * Cross-platform yes/no confirmation dialog that resolves to a boolean
 *
 * Native apps get the system alert with a cancel and a confirm button. On the
 * web React Native's Alert does nothing, so the browser's confirm() is used.
 *
 * @example
 * ```ts
 * if (await confirmAction({ title: "Cancel booking?", confirmLabel: "Cancel booking" })) {
 *   cancel();
 * }
 * ```
 */

import { Alert, Platform } from "react-native";

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** Shows the confirm button in red on iOS. */
  destructive?: boolean;
}

export const confirmAction = ({
  title,
  message,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive = false,
}: ConfirmOptions): Promise<boolean> => {
  if (Platform.OS === "web") {
    const text = message ? `${title}\n\n${message}` : title;
    return Promise.resolve(typeof window !== "undefined" && window.confirm(text));
  }

  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: cancelLabel, style: "cancel", onPress: () => resolve(false) },
        {
          text: confirmLabel,
          style: destructive ? "destructive" : "default",
          onPress: () => resolve(true),
        },
      ],
      // Android: tapping outside the dialog dismisses it.
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
};
