import { fireEvent, render, screen } from "@testing-library/react-native";

import BookingPanel from "./BookingPanel";

describe("BookingPanel", () => {
  /** Base props for BookingPanel **/
  const baseProps = {
    price: 12500,
    seatsLeft: 4,
    onSelectSeats: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Bar: price per person and a Select seats button that fires the handler.
   */
  it("renders the bar and selects seats", async () => {
    await render(<BookingPanel {...baseProps} />);
    expect(screen.getByText("₹12,500")).toBeOnTheScreen();
    expect(screen.getByText("/ person")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Select seats" }));
    expect(baseProps.onSelectSeats).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * Card: adds the dates and the seats-left line.
   */
  it("renders the card with dates and seats left", async () => {
    await render(<BookingPanel {...baseProps} variant="card" dates="15 Jan 2027 – 17 Jan 2027" />);
    expect(screen.getByText("15 Jan 2027 – 17 Jan 2027")).toBeOnTheScreen();
    expect(screen.getByText("4 seats left")).toBeOnTheScreen();
  });

  /**
   * @test
   * Sold out: the button is disabled and says so.
   */
  it("disables booking when sold out", async () => {
    await render(<BookingPanel {...baseProps} seatsLeft={0} variant="card" />);
    expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
    expect(screen.getByText("No seats left")).toBeOnTheScreen();
  });
});
