import { fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import BookingConfirmed from "./BookingConfirmed";

// Reads safe-area insets; give the provider fixed metrics so it renders synchronously.
const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

describe("BookingConfirmed", () => {
  /** Base props for BookingConfirmed **/
  const baseProps = {
    reference: "TN-2027-1049",
    tourTitle: "Coorg Weekend Escape",
    departureDate: "2027-01-15",
    seats: 2,
    amount: 25000,
    agency: "Wanderly Travels",
    onViewTrip: jest.fn(),
    onMessageAgency: jest.fn(),
    onBackToExplore: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Shows the reference, trip, amount, agency and paid status.
   */
  it("renders the confirmation", async () => {
    await render(<BookingConfirmed {...baseProps} />);
    expect(screen.getByRole("header", { name: "Booking confirmed" })).toBeOnTheScreen();
    expect(screen.getByText(/TN-2027-1049 · Coorg Weekend Escape/)).toBeOnTheScreen();
    expect(screen.getByText(/15 Jan 2027 · 2 seats/)).toBeOnTheScreen();
    expect(screen.getByText("₹25,000")).toBeOnTheScreen();
    expect(screen.getByText("Wanderly Travels")).toBeOnTheScreen();
    expect(screen.getByText("Paid")).toBeOnTheScreen();
  });

  /**
   * @test
   * Each next action fires its handler.
   */
  it("fires the next actions", async () => {
    await render(<BookingConfirmed {...baseProps} />);
    await fireEvent.press(screen.getByRole("button", { name: "View trip" }));
    await fireEvent.press(screen.getByRole("button", { name: "Message agency" }));
    await fireEvent.press(screen.getByRole("button", { name: "Back to explore" }));
    expect(baseProps.onViewTrip).toHaveBeenCalledTimes(1);
    expect(baseProps.onMessageAgency).toHaveBeenCalledTimes(1);
    expect(baseProps.onBackToExplore).toHaveBeenCalledTimes(1);
  });
});
