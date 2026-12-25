/**
 * Profile tab: the customer's name, contact and personal details, and log out
 *
 * The name and email from login show immediately; the rest fills in once the
 * full profile has loaded. Pull down to reload on phones and tablets.
 *
 * @example
 * ```tsx
 * import Profile from "@/components/Profile";
 *
 * <Profile
 *   user={user}
 *   profile={profile}
 *   loading={loading}
 *   error={error}
 *   onReload={reload}
 *   onLogOut={logOut}
 * />
 * ```
 */

import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Button from "@/components/Button";
import Panel from "@/components/Panel";
import { layout } from "@/constants/navigation";
import { tokens } from "@/constants/tokens";
import type { CustomerProfile } from "@/store/profile";
import type { SessionUser } from "@/utils/authApi";
import { formatDate } from "@/utils/formatDate";
import { useWindowWidth } from "@/utils/useWindowWidth";

import { styles } from "./Profile.styles";

const GENDER_LABELS = { female: "Female", male: "Male" } as const;
const NOT_ADDED = "Not added";

/** "Asha Rao" → "AR"; one-word names give one letter. */
const initialsOf = (name: string): string => {
  const words = name.trim().split(/\s+/);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => Array.from(word)[0]?.toUpperCase() ?? "").join("");
};

/**
 * Define the props available for the Profile component.
 */
interface ProfileProps {
  /** From login; shown until `profile` arrives. */
  user: SessionUser | null;
  profile: CustomerProfile | null;
  loading: boolean;
  error: string | null;
  onReload: () => void;
  onLogOut: () => void;
  loggingOut?: boolean;
  logOutError?: string;
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <View style={styles.error} role="alert" accessibilityLiveRegion="polite">
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

export default function Profile({
  user,
  profile,
  loading,
  error,
  onReload,
  onLogOut,
  loggingOut = false,
  logOutError,
}: ProfileProps) {
  const insets = useSafeAreaInsets();
  const wide = useWindowWidth() >= layout.tabletMinWidth;
  const name = profile?.fullName ?? user?.fullName;

  const details = profile
    ? [
        { label: "Email", value: profile.email },
        { label: "Mobile number", value: profile.phoneNumber.replace("-", " ") },
        { label: "Gender", value: profile.gender ? GENDER_LABELS[profile.gender] : NOT_ADDED },
        { label: "City", value: profile.city || NOT_ADDED },
      ]
    : user
      ? [{ label: "Email", value: user.email }]
      : [];

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.scroll, { paddingTop: insets.top + tokens["space-5"] }]}
      refreshControl={
        <RefreshControl
          // The first load has its own spinner in the panel.
          refreshing={loading && !!profile}
          onRefresh={onReload}
          tintColor={tokens["color-brand"]}
          colors={[tokens["color-brand"]]}
        />
      }
      testID="ProfileTest"
    >
      <View style={styles.column}>
        <View style={styles.header}>
          {name ? (
            <View
              style={styles.avatar}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <Text style={styles.avatarText}>{initialsOf(name)}</Text>
            </View>
          ) : null}
          <View style={styles.headerText}>
            <Text style={styles.name} accessibilityRole="header">
              {name ?? "Profile"}
            </Text>
            {profile?.createdAt ? (
              <Text style={styles.since}>
                Member since {formatDate(profile.createdAt.slice(0, 10))}
              </Text>
            ) : null}
          </View>
        </View>

        <Panel title="Personal details">
          {details.length > 0 ? (
            <View style={styles.details}>
              {details.map(({ label, value }) => (
                <View key={label} style={[styles.detail, wide && styles.detailHalf]}>
                  <Text style={styles.detailLabel}>{label}</Text>
                  <Text style={styles.detailValue} selectable>
                    {value}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
          {loading && !profile ? (
            <ActivityIndicator
              color={tokens["color-brand"]}
              accessibilityLabel="Loading your details"
              testID="ProfileLoading"
            />
          ) : null}
          {error ? (
            <>
              <ErrorBanner message={error} />
              <Button
                variant="secondary"
                label="Try again"
                onPress={onReload}
                testID="ProfileRetry"
              />
            </>
          ) : null}
        </Panel>

        {logOutError ? <ErrorBanner message={logOutError} /> : null}
        <Button
          variant="danger"
          label="Log out"
          onPress={onLogOut}
          loading={loggingOut}
          testID="ProfileLogOut"
        />
      </View>
    </ScrollView>
  );
}
