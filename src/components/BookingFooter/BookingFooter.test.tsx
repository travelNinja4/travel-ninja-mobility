import { fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import BookingFooter from "./BookingFooter";

// Reads safe-area insets; give the provider fixed metrics so it renders synchronously.
const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

describe("BookingFooter", () => {
  /** Base props for BookingFooter **/
  const baseProps = {
    label: "Continue",
    onPress: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Shows the summary and fires the call to action.
   */
  it("renders the summary and button", async () => {
    await render(<BookingFooter {...baseProps} summaryLabel="Total" summaryValue="₹25,000" />);
    expect(screen.getByText("Total")).toBeOnTheScreen();
    expect(screen.getByText("₹25,000")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
    expect(baseProps.onPress).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * Without a value, only the full-width button is shown.
   */
  it("omits the summary without a value", async () => {
    await render(<BookingFooter {...baseProps} summaryLabel="Total" />);
    expect(screen.queryByTestId("BookingFooterTest-summary")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * A disabled footer ignores presses.
   */
  it("disables the button", async () => {
    await render(<BookingFooter {...baseProps} disabled />);
    const button = screen.getByRole("button", { name: "Continue" });
    expect(button).toBeDisabled();
    await fireEvent.press(button);
    expect(baseProps.onPress).not.toHaveBeenCalled();
  });
});
