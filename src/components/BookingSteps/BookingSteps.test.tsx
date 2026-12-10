import { render, screen } from "@testing-library/react-native";

import BookingSteps from "./BookingSteps";

describe("BookingSteps", () => {
  /**
   * @test
   * Announces the current step to screen readers.
   */
  it("labels the current step", async () => {
    await render(<BookingSteps current={2} total={3} />);
    expect(screen.getByRole("progressbar", { name: "Step 2 of 3" })).toBeOnTheScreen();
  });

  /**
   * @test
   * Fills the segments up to and including the current step only.
   */
  it("fills completed segments", async () => {
    await render(<BookingSteps current={2} total={3} />);
    expect(screen.getByTestId("BookingStepsTest-segment-1-done")).toBeOnTheScreen();
    expect(screen.getByTestId("BookingStepsTest-segment-2-done")).toBeOnTheScreen();
    expect(screen.getByTestId("BookingStepsTest-segment-3")).toBeOnTheScreen();
  });
});
