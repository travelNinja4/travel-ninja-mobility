/**
 * Responsive main navigator: bottom tab bar on phones and narrow windows, top header with nav links on wide web windows
 *
 * Built on the headless `expo-router/ui` tabs so one navigator serves iOS,
 * Android and web. A hidden `TabList` declares the routes once; the visible
 * triggers are rendered in whichever bar the window width calls for, so
 * resizing a browser swaps the bar without remounting the screens.
 *
 * Screens mount on first visit and stay mounted, so switching back to a tab
 * keeps its scroll position and state.
 *
 * @example
 * ```tsx
 * // src/app/(tabs)/_layout.tsx
 * import TabNavigator from "@/components/TabNavigator";
 *
 * export default function TabsLayout() {
 *   return <TabNavigator />;
 * }
 * ```
 */

import { TabList, Tabs, TabSlot, TabTrigger } from "expo-router/ui";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import BrandLogo from "@/components/BrandLogo";
import HeaderActions from "@/components/HeaderActions";
import TabBarItem, { type TabBarItemVariant } from "@/components/TabBarItem";
import { layout, tabRoutes } from "@/constants/navigation";
import { useWindowWidth } from "@/utils/useWindowWidth";

import { styles } from "./TabNavigator.styles";

/** Visible triggers. No `href`: outside the TabList they act on the same-named route. */
function renderTriggers(variant: TabBarItemVariant) {
  return tabRoutes.map((tab) => (
    <TabTrigger key={tab.name} name={tab.name} asChild>
      <TabBarItem
        variant={variant}
        label={tab.label}
        icon={tab.icon}
        activeIcon={tab.activeIcon}
        testID={`TabBarItem-${tab.name}`}
      />
    </TabTrigger>
  ));
}

export default function TabNavigator() {
  const width = useWindowWidth();
  const insets = useSafeAreaInsets();
  const isWide = width >= layout.wideMinWidth;

  return (
    <Tabs style={styles.root} testID="TabNavigatorTest">
      {/* Route config only. Must be a direct child of Tabs with literal TabTriggers inside. */}
      <TabList style={styles.hidden}>
        {tabRoutes.map((tab) => (
          <TabTrigger key={tab.name} name={tab.name} href={tab.href} />
        ))}
      </TabList>

      {isWide && (
        <View style={[styles.header, { paddingTop: insets.top }]} testID="TabNavigatorHeader">
          <View style={styles.headerInner}>
            <BrandLogo />
            <View style={styles.headerEnd}>
              <View style={styles.headerNav} accessibilityRole="tablist">
                {renderTriggers("header")}
              </View>
              <View style={styles.headerDivider} />
              <HeaderActions />
            </View>
          </View>
        </View>
      )}

      <TabSlot style={styles.slot} />

      {!isWide && (
        <View
          style={[styles.bottomBar, { paddingBottom: insets.bottom }]}
          accessibilityRole="tablist"
          testID="TabNavigatorBottomBar"
        >
          {renderTriggers("bottom")}
        </View>
      )}
    </Tabs>
  );
}
