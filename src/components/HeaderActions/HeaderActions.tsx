/**
 * Saved-tours and notifications icon buttons shown in the app header
 *
 * Rendered in the Explore header on phones and in the top navigation header
 * on wide web windows, so the two actions are always one tap away.
 *
 * @example
 * ```tsx
 * import HeaderActions from "@/components/HeaderActions";
 *
 * <HeaderActions />
 * ```
 */

import { router } from "expo-router";
import { View } from "react-native";

import IconButton from "@/components/IconButton";

import { styles } from "./HeaderActions.styles";

// TODO: read from the notifications store once the inbox API exists.
const MOCK_HAS_UNREAD_NOTIFICATIONS = true;

/**
 * Define the props available for the HeaderActions component.
 */
interface HeaderActionsProps {
  hasUnreadNotifications?: boolean;
}

export default function HeaderActions({
  hasUnreadNotifications = MOCK_HAS_UNREAD_NOTIFICATIONS,
}: HeaderActionsProps) {
  return (
    <View style={styles.container} testID="HeaderActionsTest">
      <IconButton
        icon={{ ios: "heart", android: "favorite", web: "favorite" }}
        label="Saved tours"
        onPress={() => router.push("/favorites")}
        testID="HeaderActionsFavorites"
      />
      <IconButton
        icon={{ ios: "bell", android: "notifications", web: "notifications" }}
        label={hasUnreadNotifications ? "Notifications, unread" : "Notifications"}
        showDot={hasUnreadNotifications}
        onPress={() => router.push("/notifications")}
        testID="HeaderActionsNotifications"
      />
    </View>
  );
}
