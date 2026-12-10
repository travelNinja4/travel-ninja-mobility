import { fireEvent, render, screen } from "@testing-library/react-native";

import TabBarItem from "./TabBarItem";

describe("TabBarItem", () => {
  /** Base props for TabBarItem **/
  const baseProps = {
    label: "Explore",
    icon: { ios: "house", android: "home", web: "home" } as const,
  };

  /**
   * @test
   * Renders the label and exposes itself as an unselected tab by default.
   */
  it("renders as an unselected tab", async () => {
    await render(<TabBarItem {...baseProps} />);
    expect(screen.getByTestId("TabBarItemTest")).toBeOnTheScreen();
    expect(screen.getByText("Explore")).toBeOnTheScreen();
    expect(screen.getByRole("tab", { name: "Explore" })).not.toBeSelected();
  });

  /**
   * @test
   * isFocused (supplied by TabTrigger) marks the tab as selected, in both variants.
   */
  it.each(["bottom", "header"] as const)(
    "marks the %s tab selected when focused",
    async (variant) => {
      await render(<TabBarItem {...baseProps} variant={variant} isFocused />);
      expect(screen.getByRole("tab", { name: "Explore" })).toBeSelected();
    },
  );

  /**
   * @test
   * Forwards presses, so TabTrigger's onPress performs the navigation.
   */
  it("calls onPress", async () => {
    const onPress = jest.fn();
    await render(<TabBarItem {...baseProps} onPress={onPress} />);
    await fireEvent.press(screen.getByRole("tab"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
