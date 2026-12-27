import { fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { findMockTour, type MockTour } from "@/constants/mockTours";

import SelectSeats from "./SelectSeats";

// Reads safe-area insets; give the provider fixed metrics so it renders synchronously.
const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

const tour = findMockTour("coorg-weekend-escape") as MockTour;

describe("SelectSeats", () => {
  /** Base props for SelectSeats **/
  const baseProps = {
    tour,
    seats: 2,
    onChangeSeats: jest.fn(),
    onBack: jest.fn(),
    onContinue: jest.fn(),
    onMessageAgency: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Shows the tour, dates, availability and the total for the chosen seats.
   */
  it("renders the tour and total", async () => {
    await render(<SelectSeats {...baseProps} />);
    expect(screen.getByText("Coorg Weekend Escape")).toBeOnTheScreen();
    expect(screen.getByText("15–17 Jan 2027")).toBeOnTheScreen();
    expect(screen.getByText("4 seats available")).toBeOnTheScreen();
    expect(screen.getByText("₹12,500 × 2")).toBeOnTheScreen();
    // In the panel and in the footer.
    expect(screen.getAllByText("₹25,000")).toHaveLength(2);
  });

  /**
   * @test
   * The stepper is capped at the seats left on the tour.
   */
  it("caps seats at availability", async () => {
    await render(<SelectSeats {...baseProps} seats={4} />);
    expect(screen.getByRole("button", { name: "More seats" })).toBeDisabled();

    await fireEvent.press(screen.getByRole("button", { name: "Fewer seats" }));
    expect(baseProps.onChangeSeats).toHaveBeenCalledWith(3);
  });

  /**
   * @test
   * Continue, back and message-the-agency fire their handlers.
   */
  it("fires its actions", async () => {
    await render(<SelectSeats {...baseProps} />);
    await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
    await fireEvent.press(screen.getByRole("button", { name: "Back" }));
    await fireEvent.press(screen.getByRole("button", { name: "Message Wanderly Travels" }));
    expect(baseProps.onContinue).toHaveBeenCalledTimes(1);
    expect(baseProps.onBack).toHaveBeenCalledTimes(1);
    expect(baseProps.onMessageAgency).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * Seats taken by others since picking block Continue until the count is lowered.
   */
  it("asks for fewer seats when some were taken", async () => {
    await render(<SelectSeats {...baseProps} seats={4} tour={{ ...tour, seatsLeft: 2 }} />);
    expect(screen.getByText(/Only 2 seats left/)).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
    await fireEvent.press(screen.getByRole("button", { name: "Fewer seats" }));
    expect(baseProps.onChangeSeats).toHaveBeenCalledWith(3);
  });

  /**
   * @test
   * A sold-out tour hides the stepper and disables Continue.
   */
  it("handles a sold-out tour", async () => {
    await render(<SelectSeats {...baseProps} tour={{ ...tour, seatsLeft: 0 }} />);
    expect(screen.getByText("No seats left")).toBeOnTheScreen();
    expect(screen.queryByRole("adjustable")).not.toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
  });
});
