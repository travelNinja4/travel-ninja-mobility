import { fireEvent, render, screen } from "@testing-library/react-native";

import IconButton from "./IconButton";

describe("IconButton", () => {
  /** Base props for IconButton **/
  const baseProps = {
    icon: { ios: "bell", android: "notifications", web: "notifications" } as const,
    label: "Notifications",
    onPress: jest.fn(),
  };

  /**
   * @test
   * Exposed as a button named by its label, with no dot by default.
   */
  it("renders an accessible button without a dot", async () => {
    await render(<IconButton {...baseProps} />);
    expect(screen.getByRole("button", { name: "Notifications" })).toBeOnTheScreen();
    expect(screen.queryByTestId("IconButtonTest-dot")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * showDot renders the unread dot.
   */
  it("shows the dot", async () => {
    await render(<IconButton {...baseProps} showDot />);
    expect(screen.getByTestId("IconButtonTest-dot")).toBeOnTheScreen();
  });

  /**
   * @test
   * Forwards presses.
   */
  it("calls onPress", async () => {
    const onPress = jest.fn();
    await render(<IconButton {...baseProps} onPress={onPress} />);
    await fireEvent.press(screen.getByRole("button"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
