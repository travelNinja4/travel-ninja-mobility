import { fireEvent, render, screen } from "@testing-library/react-native";

import { mockBookings } from "@/constants/mockBookings";
import { findMockTour, type MockTour } from "@/constants/mockTours";

import TripCard from "./TripCard";

const booking = mockBookings[0]; // Alleppey, confirmed, 22 Jan 2027, 2 seats, ₹37,800
const trip = { booking, tour: findMockTour(booking.tourId) as MockTour };

describe("TripCard", () => {
  const onPress = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Shows the fields from the design: title, status, date and seats, amount and reference.
   */
  it("renders the booking details", async () => {
    await render(<TripCard trip={trip} onPress={onPress} />);
    expect(screen.getByText("Alleppey Houseboat Retreat")).toBeOnTheScreen();
    expect(screen.getByText("Confirmed")).toBeOnTheScreen();
    expect(screen.getByText("22 Jan 2027 · 2 seats")).toBeOnTheScreen();
    expect(screen.getByText("₹37,800")).toBeOnTheScreen();
    expect(screen.getByText("TN-2027-1042")).toBeOnTheScreen();
  });

  /**
   * @test
   * One seat reads in the singular, and the status label follows the booking.
   */
  it("labels a single-seat cancelled booking", async () => {
    await render(
      <TripCard
        trip={{ ...trip, booking: { ...booking, seats: 1, status: "cancelled" } }}
        onPress={onPress}
      />,
    );
    expect(screen.getByText("22 Jan 2027 · 1 seat")).toBeOnTheScreen();
    expect(screen.getByText("Cancelled")).toBeOnTheScreen();
  });

  /**
   * @test
   * Pressing the card reports the trip.
   */
  it("opens the trip when pressed", async () => {
    await render(<TripCard trip={trip} onPress={onPress} />);
    await fireEvent.press(screen.getByRole("button", { name: /^Alleppey Houseboat Retreat,/ }));
    expect(onPress).toHaveBeenCalledWith(trip);
  });
});
