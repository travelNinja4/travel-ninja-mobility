import { fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { mockBookings } from "@/constants/mockBookings";
import { findMockTour, type MockTour } from "@/constants/mockTours";
import type { Booking } from "@/store/trips";
import { useWindowWidth } from "@/utils/useWindowWidth";

import TripDetail, { canRequestCancellation, travelerSummary } from "./TripDetail";

jest.mock("@/utils/useWindowWidth", () => ({ useWindowWidth: jest.fn() }));

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

const tripFor = (booking: Booking) => ({ booking, tour: findMockTour(booking.tourId) as MockTour });
// Alleppey, confirmed, 22–25 Jan 2027, Sneha + Arjun, vegetarian meals, UPI.
const confirmed = mockBookings[0];
const TODAY = "2026-12-10";

describe("TripDetail", () => {
  const baseProps = {
    trip: tripFor(confirmed),
    onTourInfo: jest.fn(),
    onRequestCancellation: jest.fn(),
    onBookAgain: jest.fn(),
    onRefresh: jest.fn(),
    today: TODAY,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useWindowWidth as jest.Mock).mockReturnValue(390);
  });

  /**
   * @test
   * Shows the booking summary, facts and travelers from the design.
   */
  it("renders the booking details", async () => {
    await render(<TripDetail {...baseProps} />);
    expect(screen.getByRole("header", { name: "Alleppey Houseboat Retreat" })).toBeOnTheScreen();
    expect(screen.getByText("Confirmed")).toBeOnTheScreen();
    expect(screen.getByText(/^TN-2027-1042 · /)).toBeOnTheScreen();
    expect(screen.getByText("22 Jan 2027")).toBeOnTheScreen();
    expect(screen.getByText("Returns 25 Jan 2027")).toBeOnTheScreen();
    expect(screen.getByText("2 adults")).toBeOnTheScreen();
    expect(screen.getByText("₹37,800")).toBeOnTheScreen();
    expect(screen.getByText("UPI")).toBeOnTheScreen();

    expect(screen.getByText("Sneha Krishnan")).toBeOnTheScreen();
    expect(screen.getByText("Arjun Krishnan")).toBeOnTheScreen();
    expect(screen.getByText("Vegetarian meals requested")).toBeOnTheScreen();
  });

  /**
   * @test
   * Tour info and Request cancellation report the trip; there's no Message button.
   */
  it("opens the tour and requests cancellation", async () => {
    await render(<TripDetail {...baseProps} />);
    expect(screen.queryByRole("button", { name: "Message" })).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Tour info" }));
    expect(baseProps.onTourInfo).toHaveBeenCalledWith(baseProps.trip);

    await fireEvent.press(screen.getByRole("button", { name: "Request cancellation" }));
    expect(baseProps.onRequestCancellation).toHaveBeenCalledWith(baseProps.trip);
  });

  /**
   * @test
   * Cancelled trips explain their state and can't be cancelled again.
   */
  it("offers only Book again for a cancelled trip", async () => {
    const trip = tripFor({ ...confirmed, status: "cancelled", cancelledAt: Date.now() });
    await render(<TripDetail {...baseProps} trip={trip} />);
    expect(screen.getByText("Cancelled")).toBeOnTheScreen();
    expect(screen.getByText(/You cancelled this booking/)).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Request cancellation" })).not.toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Tour info" })).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Book again" }));
    expect(baseProps.onBookAgain).toHaveBeenCalledWith(trip);
  });

  /**
   * @test
   * Past trips have no actions. This one also has no traveler details, so it
   * skips the travelers panel.
   */
  it("shows no actions for a past trip", async () => {
    const past = mockBookings.find((b) => b.reference === "TN-2026-1018") as Booking;
    await render(<TripDetail {...baseProps} trip={tripFor(past)} />);
    expect(screen.getByText("1 adult")).toBeOnTheScreen();
    expect(screen.getByText(/This trip has ended/)).toBeOnTheScreen();
    expect(screen.queryByTestId("TripDetailTravelers")).not.toBeOnTheScreen();
    expect(screen.queryByRole("button")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * Payment follows the booking, and an unpaid one isn't waiting for the agency.
   */
  it("shows the payment status", async () => {
    const trip = tripFor({ ...confirmed, status: "pending", paymentStatus: "unpaid" });
    await render(<TripDetail {...baseProps} trip={trip} />);
    expect(screen.getByText("Not paid")).toBeOnTheScreen();
    expect(screen.getByText("This booking is waiting for payment.")).toBeOnTheScreen();
  });

  /**
   * @test
   * An expired booking says why and can be booked again.
   */
  it("explains an expired booking", async () => {
    await render(<TripDetail {...baseProps} trip={tripFor({ ...confirmed, status: "expired" })} />);
    expect(screen.getByText(/wasn’t paid in time/)).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Book again" })).toBeOnTheScreen();
  });

  /**
   * @test
   * A failed refresh keeps the saved details up and says they may be old.
   */
  it("keeps the details when a refresh fails", async () => {
    await render(<TripDetail {...baseProps} refreshError="You're offline." />);
    expect(
      screen.getByText(/^You're offline\. These details may be out of date/),
    ).toBeOnTheScreen();
    expect(screen.getByText("Sneha Krishnan")).toBeOnTheScreen();
  });

  /**
   * @test
   * A confirmed trip whose dates have gone by counts as past, like in the My trips filter.
   */
  it("treats a confirmed trip that has ended as past", async () => {
    await render(<TripDetail {...baseProps} today="2027-02-01" />);
    expect(screen.getByText(/This trip has ended/)).toBeOnTheScreen();
    expect(screen.queryByRole("button")).not.toBeOnTheScreen();
  });
});

describe("travelerSummary", () => {
  it.each([
    [{ adults: 2, children: 0 }, "2 adults"],
    [{ adults: 1, children: 1 }, "1 adult, 1 child"],
    [{ adults: 1, children: 2 }, "1 adult, 2 children"],
  ])("summarises %j as %p", (fields, expected) => {
    expect(travelerSummary({ ...confirmed, ...fields })).toBe(expected);
  });
});

describe("canRequestCancellation", () => {
  it("allows confirmed and pending trips that haven't started", () => {
    expect(canRequestCancellation(confirmed, TODAY)).toBe(true);
    expect(canRequestCancellation({ ...confirmed, status: "pending" }, TODAY)).toBe(true);
  });

  it("refuses once the trip has started, or when it's cancelled or completed", () => {
    expect(canRequestCancellation(confirmed, confirmed.departureDate)).toBe(false);
    expect(canRequestCancellation({ ...confirmed, status: "cancelled" }, TODAY)).toBe(false);
    expect(canRequestCancellation({ ...confirmed, status: "completed" }, TODAY)).toBe(false);
  });
});
