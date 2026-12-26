/**
 * Verification code modal: bottom sheet on phones, centred dialog on wide screens, with resend timer
 *
 * Opens over the login screen once a code has been sent, so the number the user
 * just typed stays on screen behind it and "Change number" is a single tap. The
 * code verifies itself as soon as the last digit lands (typed, pasted or
 * autofilled from the SMS); the Verify button is there for anyone who expects one.
 *
 * Dismisses on the backdrop, the close button, Android back and Escape on the web.
 * All state lives in the content, which Modal unmounts on close, so every open
 * starts fresh: empty code, no error, a new resend countdown.
 *
 * @example
 * ```tsx
 * import OtpModal from "@/components/OtpModal";
 *
 * <OtpModal
 *   visible={otpSent}
 *   phoneLabel="+91 98765 43210"
 *   onVerify={(code) => verifyOtp(phone, code)}
 *   onResend={() => sendOtp(phone)}
 *   onClose={() => setOtpSent(false)}
 * />
 * ```
 */

import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  Text,
  type TextInputInstance,
  View,
} from "react-native";
import Animated, { Easing, FadeIn, SlideInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "@/components/Button";
import OtpInput from "@/components/OtpInput";
import { otp } from "@/constants/otp";
import { tokens } from "@/constants/tokens";
import { ApiError } from "@/utils/apiClient";
import { errorMessage } from "@/utils/errorMessage";
import { useWindowWidth } from "@/utils/useWindowWidth";

import { DIALOG_MIN_WIDTH, styles } from "./OtpModal.styles";

const ease = Easing.bezier(...tokens.ease);
const SHEET_ENTER = SlideInDown.duration(tokens.dur * 1.5).easing(ease);
const DIALOG_ENTER = FadeIn.duration(tokens.dur).easing(ease);
const CLOSE_ICON = { ios: "xmark", android: "close", web: "close" } as const;
const CLOSE_ICON_SIZE = 20;

/**
 * Define the props available for the OtpModal component.
 */
interface OtpModalProps {
  visible: boolean;
  /** The number the code went to, formatted for reading, e.g. "+91 98765 43210". */
  phoneLabel: string;
  /** Seconds until "Resend code" unlocks after opening. Defaults to the full cooldown. */
  resendIn?: number;
  /** Resolve to finish sign-in; reject with a user-facing message to show it and let them retry. */
  onVerify: (code: string) => Promise<void>;
  /** Sends a fresh code. Reject with a user-facing message on failure. */
  onResend: () => Promise<void>;
  /** Closes without signing in: backdrop, close button, "Change number", back or Escape. */
  onClose: () => void;
  testID?: string;
}

export default function OtpModal({
  visible,
  onClose,
  testID = "OtpModalTest",
  ...contentProps
}: OtpModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      // The backdrop fades; the sheet itself slides in (see OtpModalContent).
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <OtpModalContent {...contentProps} onClose={onClose} testID={testID} />
    </Modal>
  );
}

function OtpModalContent({
  phoneLabel,
  resendIn = otp.resendCooldownSeconds,
  onVerify,
  onResend,
  onClose,
  testID,
}: Omit<OtpModalProps, "visible"> & { testID: string }) {
  const insets = useSafeAreaInsets();
  const isDialog = useWindowWidth() >= DIALOG_MIN_WIDTH;
  const inputRef = useRef<TextInputInstance>(null);

  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [pending, setPending] = useState<"verify" | "resend" | null>(null);
  /** Why no code can be verified: this one is used up (resend fixes it), or the API blocked us. */
  const [locked, setLocked] = useState<"code" | "blocked" | null>(null);
  const wrongTries = useRef(0);

  // A deadline rather than a decrementing counter, so time spent in the
  // background (when JS timers pause) still counts toward the cooldown.
  const [resendAt, setResendAt] = useState(() => Date.now() + resendIn * 1000);
  const [now, setNow] = useState(() => Date.now());
  const secondsLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));
  const counting = secondsLeft > 0;

  useEffect(() => {
    if (!counting) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [counting]);

  // A locked field can't take focus, so give it back once a new code unlocks it.
  useEffect(() => {
    if (!locked) inputRef.current?.focus();
  }, [locked]);

  const startCooldown = (seconds: number) => {
    const from = Date.now();
    setNow(from);
    setResendAt(from + seconds * 1000);
  };

  const changeCode = (next: string) => {
    setCode(next);
    setError(undefined);
    setNotice(undefined);
  };

  const verify = async (value = code) => {
    if (pending || locked || value.length !== otp.length) return;
    setPending("verify");
    try {
      await onVerify(value);
    } catch (err) {
      const reason = err instanceof ApiError ? err.code : undefined;
      if (reason === "INVALID_OTP") wrongTries.current += 1;
      setCode("");
      if (reason === "TOO_MANY_OTP_ATTEMPTS") {
        setLocked("blocked");
        setError(errorMessage(err));
      } else if (wrongTries.current >= otp.maxAttempts) {
        setLocked("code");
        setError("Too many wrong tries. Tap Resend code to get a new one.");
      } else {
        setError(errorMessage(err));
        inputRef.current?.focus();
      }
    } finally {
      setPending(null);
    }
  };

  const resend = async () => {
    if (pending || counting) return;
    setPending("resend");
    setError(undefined);
    try {
      await onResend();
      setCode("");
      setNotice("A new code is on its way.");
      wrongTries.current = 0;
      setLocked(null);
      startCooldown(otp.resendCooldownSeconds);
      inputRef.current?.focus();
    } catch (err) {
      setError(errorMessage(err));
      if (err instanceof ApiError && err.retryAfter) startCooldown(err.retryAfter);
    } finally {
      setPending(null);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.overlay, isDialog ? styles.overlayDialog : styles.overlaySheet]}
    >
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        // Pointer-only dismiss: the dialog is modal to screen readers, which use the Close button.
        accessible={false}
        testID={`${testID}-backdrop`}
      />

      <Animated.View
        entering={isDialog ? DIALOG_ENTER : SHEET_ENTER}
        style={[
          styles.card,
          isDialog
            ? styles.dialog
            : [styles.sheet, { paddingBottom: insets.bottom + tokens["space-5"] }],
        ]}
        role="dialog"
        aria-modal
        aria-labelledby={`${testID}-title`}
        accessibilityViewIsModal
        testID={testID}
      >
        {isDialog ? null : <View style={styles.grabber} />}

        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title} accessibilityRole="header" nativeID={`${testID}-title`}>
              Enter verification code
            </Text>
            <Text style={styles.lead}>
              We sent a {otp.length}-digit code to <Text style={styles.phone}>{phoneLabel}</Text>
              {"  "}
              <Text
                style={styles.link}
                onPress={onClose}
                accessibilityRole="link"
                accessibilityHint="Closes this and lets you edit the number"
                suppressHighlighting
              >
                Change
              </Text>
            </Text>
          </View>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={8}
            style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
            testID={`${testID}-close`}
          >
            <SymbolView
              name={CLOSE_ICON}
              size={CLOSE_ICON_SIZE}
              tintColor={tokens["color-text-secondary"]}
              accessible={false}
            />
          </Pressable>
        </View>

        <OtpInput
          ref={inputRef}
          value={code}
          onChangeText={changeCode}
          onComplete={(value) => void verify(value)}
          hasError={!!error}
          editable={pending !== "verify" && !locked}
          // Android can drop autoFocus while the modal window is still opening; the
          // input covers the boxes, so one tap anywhere on them focuses it anyway.
          autoFocus
          testID={`${testID}-code`}
        />

        {error ? (
          <Text style={styles.error} role="alert" accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : notice ? (
          <Text style={styles.notice} accessibilityLiveRegion="polite">
            {notice}
          </Text>
        ) : null}

        <Button
          label="Verify"
          onPress={() => void verify()}
          disabled={code.length !== otp.length || pending === "resend" || locked !== null}
          loading={pending === "verify"}
          testID={`${testID}-verify`}
        />

        {/* A new code can't be verified either while the API is blocking us. */}
        {locked === "blocked" ? null : (
          <View style={styles.resendRow}>
            <Text style={styles.muted}>Didn&apos;t get it?</Text>
            {counting ? (
              <Text style={styles.muted} accessibilityLiveRegion="none">
                Resend in {secondsLeft}s
              </Text>
            ) : (
              <Pressable
                onPress={() => void resend()}
                disabled={pending !== null}
                accessibilityRole="button"
                accessibilityLabel="Resend code"
                accessibilityState={{ disabled: pending !== null, busy: pending === "resend" }}
                hitSlop={8}
                style={({ pressed }) => pressed && styles.pressed}
                testID={`${testID}-resend`}
              >
                <Text style={[styles.resendLink, pending !== null && styles.disabledLink]}>
                  {pending === "resend" ? "Sending…" : "Resend code"}
                </Text>
              </Pressable>
            )}
          </View>
        )}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}
