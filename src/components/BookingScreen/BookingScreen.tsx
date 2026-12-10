/**
 * Scaffold for booking steps: step bar, centred scrolling column and pinned footer
 *
 * Draws its own top bar instead of using the native stack header, so the
 * keyboard-avoiding view spans the whole screen and the footer always rides
 * just above the keyboard on both iOS and Android. Content sits in one centred
 * column that is full width on phones and capped on tablets and desktop.
 *
 * @example
 * ```tsx
 * import BookingScreen from "@/components/BookingScreen";
 *
 * <BookingScreen
 *   title="Book seats"
 *   step={1}
 *   onBack={router.back}
 *   footer={<BookingFooter label="Continue" onPress={next} />}
 * >
 *   <Panel>…</Panel>
 * </BookingScreen>
 * ```
 */

import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import BookingSteps from "@/components/BookingSteps";
import { tokens } from "@/constants/tokens";

import { BACK_ICON_SIZE, styles } from "./BookingScreen.styles";

/** Seats → travelers → payment. */
export const BOOKING_STEP_COUNT = 3;

/**
 * Define the props available for the BookingScreen component.
 */
interface BookingScreenProps {
  title: string;
  /** 1-based position in the flow. */
  step: number;
  onBack: () => void;
  children: ReactNode;
  /** Usually a BookingFooter; pinned below the scrolling content. */
  footer?: ReactNode;
  testID?: string;
}

export default function BookingScreen({
  title,
  step,
  onBack,
  children,
  footer,
  testID = "BookingScreenTest",
}: BookingScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView style={styles.root} behavior="padding" testID={testID}>
      <StatusBar style="dark" />
      <View style={[styles.topbar, { paddingTop: insets.top }]}>
        <View style={styles.topbarInner}>
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={8}
            style={({ pressed }) => [styles.back, pressed && styles.backPressed]}
            testID={`${testID}-back`}
          >
            <SymbolView
              name={{ ios: "chevron.left", android: "arrow_back", web: "arrow_back" }}
              size={BACK_ICON_SIZE}
              tintColor={tokens["color-text"]}
              accessible={false}
            />
          </Pressable>
          <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
            {title}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.column}>
          <BookingSteps current={step} total={BOOKING_STEP_COUNT} />
          {children}
        </View>
      </ScrollView>

      {footer}
    </KeyboardAvoidingView>
  );
}
