import { fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { mockBookings } from "@/constants/mockBookings";
import { findMockTour, type MockTour } from "@/constants/mockTours";
import { useWindowWidth } from "@/utils/useWindowWidth";

import Trips from "./Trips";

jest.mock("@/utils/useWindowWidth", () => ({ useWindowWidth: jest.fn() }));

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

const trips = mockBookings.map((booking) => ({
  booking,
  tour: findMockTour(booking.tourId) as MockTour,
}));
const TODAY = "2026-12-10";

describe("Trips", () => {
  const baseProps = {
    trips,
    onRefresh: jest.fn(),
    onRetry: jest.fn(),
    onTripPress: jest.fn(),
    onExplore: jest.fn(),
    today: TODAY,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useWindowWidth as jest.Mock).mockReturnValue(390);
  });

  /**
   * @test
   * Opens on Upcoming, soonest first, with a count on every chip.
   */
  it("lists upcoming trips first", async () => {
    await render(<Trips {...baseProps} />);
    expect(screen.getByRole("header", { name: "My trips" })).toBeOnTheScreen();
    expect(screen.getByRole("tab", { name: "Upcoming, 2" })).toBeSelected();
    expect(screen.getByRole("tab", { name: "Past, 2" })).toBeOnTheScreen();
    expect(screen.getByRole("tab", { name: "Cancelled, 1" })).toBeOnTheScreen();

    const cards = screen.getAllByTestId(/^TripCard-TN-\d{4}-\d{4}$/);
    expect(cards.map((card) => card.props.testID)).toEqual([
      "TripCard-TN-2027-1041",
      "TripCard-TN-2027-1042",
    ]);
  });

  /**
   * @test
   * Switching filters swaps the list.
   */
  it("filters by status", async () => {
    await render(<Trips {...baseProps} />);

    await fireEvent.press(screen.getByRole("tab", { name: "Cancelled, 1" }));
    expect(screen.getByTestId("TripCard-TN-2027-1039")).toBeOnTheScreen();
    expect(screen.queryByTestId("TripCard-TN-2027-1042")).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("tab", { name: "Past, 2" }));
    expect(screen.getByTestId("TripCard-TN-2026-1036")).toBeOnTheScreen();
    expect(screen.getByTestId("TripCard-TN-2026-1018")).toBeOnTheScreen();
  });

  /**
   * @test
   * Pressing a card reports its trip.
   */
  it("opens a trip", async () => {
    await render(<Trips {...baseProps} />);
    await fireEvent.press(screen.getByTestId("TripCard-TN-2027-1042"));
    expect(baseProps.onTripPress).toHaveBeenCalledWith(trips[0]);
  });

  /**
   * @test
   * Until the list arrives there are no counts, and nothing claims there are no trips.
   */
  it("shows a spinner while loading", async () => {
    await render(<Trips {...baseProps} trips={[]} loading />);
    expect(screen.getByLabelText("Loading your trips")).toBeOnTheScreen();
    expect(screen.getByRole("tab", { name: "Upcoming" })).toBeOnTheScreen();
    expect(screen.queryByTestId("TripsEmpty")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * A failed first load can be retried; a failed refresh keeps the trips up.
   */
  it("shows a failed load", async () => {
    const { rerender } = await render(
      <Trips {...baseProps} trips={[]} loading error="You're offline." />,
    );
    await fireEvent.press(screen.getByRole("button", { name: "Try again" }));
    expect(baseProps.onRetry).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("TripsEmpty")).not.toBeOnTheScreen();

    await rerender(
      <SafeAreaProvider initialMetrics={metrics}>
        <Trips {...baseProps} error="You're offline." />
      </SafeAreaProvider>,
    );
    expect(screen.getByText("You're offline.")).toBeOnTheScreen();
    expect(screen.getByTestId("TripCard-TN-2027-1042")).toBeOnTheScreen();
  });

  /**
   * @test
   * With no bookings, Upcoming points back to Explore; other filters just explain.
   */
  it("shows empty states", async () => {
    await render(<Trips {...baseProps} trips={[]} />);
    expect(screen.getByRole("header", { name: "No upcoming trips" })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Explore tours" }));
    expect(baseProps.onExplore).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByRole("tab", { name: "Past, 0" }));
    expect(screen.getByRole("header", { name: "No past trips yet" })).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Explore tours" })).not.toBeOnTheScreen();
  });
});
