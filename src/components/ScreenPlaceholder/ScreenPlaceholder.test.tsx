import { render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import ScreenPlaceholder from "./ScreenPlaceholder";

// Reads safe-area insets; give the provider fixed metrics so it renders synchronously.
const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

describe("ScreenPlaceholder", () => {
  /**
   * @test
   * Renders the title as a header and the description below it.
   */
  it("renders the title and description", async () => {
    await render(<ScreenPlaceholder title="Trips" description="Your bookings." />);
    expect(screen.getByTestId("ScreenPlaceholderTest")).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Trips" })).toBeOnTheScreen();
    expect(screen.getByText("Your bookings.")).toBeOnTheScreen();
  });

  /**
   * @test
   * The description is optional.
   */
  it("renders without a description", async () => {
    await render(<ScreenPlaceholder title="Profile" />);
    expect(screen.getByRole("header", { name: "Profile" })).toBeOnTheScreen();
  });
});
