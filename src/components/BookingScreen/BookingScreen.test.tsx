import { fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import BookingScreen from "./BookingScreen";

// Reads safe-area insets; give the provider fixed metrics so it renders synchronously.
const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

describe("BookingScreen", () => {
  /** Base props for BookingScreen **/
  const baseProps = {
    title: "Book seats",
    step: 1,
    onBack: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Renders the title, step bar, content and footer.
   */
  it("renders the scaffold", async () => {
    await render(
      <BookingScreen {...baseProps} footer={<Text>Footer</Text>}>
        <Text>Body</Text>
      </BookingScreen>,
    );
    expect(screen.getByRole("header", { name: "Book seats" })).toBeOnTheScreen();
    expect(screen.getByRole("progressbar", { name: "Step 1 of 3" })).toBeOnTheScreen();
    expect(screen.getByText("Body")).toBeOnTheScreen();
    expect(screen.getByText("Footer")).toBeOnTheScreen();
  });

  /**
   * @test
   * The back button calls onBack.
   */
  it("goes back", async () => {
    await render(
      <BookingScreen {...baseProps}>
        <Text>Body</Text>
      </BookingScreen>,
    );
    await fireEvent.press(screen.getByRole("button", { name: "Back" }));
    expect(baseProps.onBack).toHaveBeenCalledTimes(1);
  });
});
