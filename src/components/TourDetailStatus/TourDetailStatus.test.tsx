import { fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { mockTours } from "@/constants/mockTours";

import TourDetailStatus from "./TourDetailStatus";

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

describe("TourDetailStatus", () => {
  const baseProps = { onRetry: jest.fn(), onBack: jest.fn() };

  /**
   * @test
   * While loading, what the card showed is already there and back works.
   */
  it("shows the preview while loading", async () => {
    await render(<TourDetailStatus {...baseProps} preview={mockTours[0]} />);
    expect(screen.getByRole("header", { name: "Coorg Weekend Escape" })).toBeOnTheScreen();
    expect(screen.getByLabelText("Loading tour details")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Back" }));
    expect(baseProps.onBack).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * A failure replaces the spinner with the message and a retry.
   */
  it("offers a retry after an error", async () => {
    await render(<TourDetailStatus {...baseProps} error="No connection" />);
    expect(screen.getByText("No connection")).toBeOnTheScreen();
    expect(screen.queryByLabelText("Loading tour details")).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Try again" }));
    expect(baseProps.onRetry).toHaveBeenCalledTimes(1);
  });
});
