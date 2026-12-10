import { act, fireEvent, screen } from "@testing-library/react-native";
import { renderRouter } from "expo-router/testing-library";
import { Text } from "react-native";

import { useWindowWidth } from "@/utils/useWindowWidth";

import TabNavigator from "./TabNavigator";

jest.mock("@/utils/useWindowWidth", () => ({ useWindowWidth: jest.fn() }));

const mockWindow = (width: number) => (useWindowWidth as jest.Mock).mockReturnValue(width);

const routes = {
  "(tabs)/_layout": () => <TabNavigator />,
  "(tabs)/explore": () => <Text>Explore screen</Text>,
  "(tabs)/trips": () => <Text>Trips screen</Text>,
  "(tabs)/profile": () => <Text>Profile screen</Text>,
};

describe("TabNavigator", () => {
  /**
   * @test
   * Phone width: bottom bar with the three tabs, no header, Explore focused.
   */
  it("shows the bottom bar on narrow windows", async () => {
    mockWindow(390);
    await renderRouter(routes, { initialUrl: "/explore" });

    expect(screen.getByTestId("TabNavigatorBottomBar")).toBeOnTheScreen();
    expect(screen.queryByTestId("TabNavigatorHeader")).not.toBeOnTheScreen();
    expect(screen.getByText("Explore screen")).toBeOnTheScreen();
    expect(screen.getByRole("tab", { name: "Explore" })).toBeSelected();
    expect(screen.getByRole("tab", { name: "Trips" })).not.toBeSelected();
    expect(screen.getByRole("tab", { name: "Profile" })).toBeOnTheScreen();
  });

  /**
   * @test
   * Wide web width: header with brand and nav links replaces the bottom bar.
   */
  it("shows the top header on wide windows", async () => {
    mockWindow(1280);
    await renderRouter(routes, { initialUrl: "/explore" });

    expect(screen.getByTestId("TabNavigatorHeader")).toBeOnTheScreen();
    expect(screen.getByText("TravelNinja")).toBeOnTheScreen();
    expect(screen.queryByTestId("TabNavigatorBottomBar")).not.toBeOnTheScreen();
    expect(screen.getByRole("tab", { name: "Explore" })).toBeSelected();
  });

  /**
   * @test
   * Pressing a tab navigates to its route and moves the focus.
   */
  it("navigates between tabs", async () => {
    mockWindow(390);
    await renderRouter(routes, { initialUrl: "/explore" });

    await fireEvent.press(screen.getByRole("tab", { name: "Trips" }));
    await act(async () => {});

    expect(screen).toHavePathname("/trips");
    expect(screen.getByText("Trips screen")).toBeOnTheScreen();
    expect(screen.getByRole("tab", { name: "Trips" })).toBeSelected();

    await fireEvent.press(screen.getByRole("tab", { name: "Profile" }));
    expect(screen).toHavePathname("/profile");
  });

  /**
   * @test
   * Deep links (and web URLs) open the matching tab directly.
   */
  it("opens the tab matching the initial URL", async () => {
    mockWindow(390);
    await renderRouter(routes, { initialUrl: "/profile" });

    expect(screen.getByText("Profile screen")).toBeOnTheScreen();
    expect(screen.getByRole("tab", { name: "Profile" })).toBeSelected();
  });
});
