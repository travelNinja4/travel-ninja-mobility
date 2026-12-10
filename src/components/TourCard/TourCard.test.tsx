import { fireEvent, render, screen } from "@testing-library/react-native";

import { mockTours } from "@/constants/mockTours";

import TourCard from "./TourCard";

const tour = mockTours[0]; // Coorg Weekend Escape, ₹12,500, 3 days, 4.8

describe("TourCard", () => {
  /**
   * @test
   * Shows every field from the design: badge, meta line, title, agency, price, rating.
   */
  it("renders the tour details", async () => {
    await render(<TourCard tour={tour} />);
    expect(screen.getByTestId("TourCardTest")).toBeOnTheScreen();
    expect(screen.getByText("Nature")).toBeOnTheScreen();
    expect(screen.getByText("Coorg, Karnataka · 3 days")).toBeOnTheScreen();
    expect(screen.getByText("Coorg Weekend Escape")).toBeOnTheScreen();
    expect(screen.getByText("Wanderly Travels")).toBeOnTheScreen();
    expect(screen.getByText(/₹12,500/)).toBeOnTheScreen();
    expect(screen.getByText("4.8")).toBeOnTheScreen();
  });

  /**
   * @test
   * With onPress it's a button that reports which tour was pressed.
   */
  it("calls onPress with the tour", async () => {
    const onPress = jest.fn();
    await render(<TourCard tour={tour} onPress={onPress} />);
    await fireEvent.press(screen.getByRole("button", { name: /Coorg Weekend Escape/ }));
    expect(onPress).toHaveBeenCalledWith(tour);
  });

  /**
   * @test
   * Without onPress it isn't announced as a button.
   */
  it("is not a button without onPress", async () => {
    await render(<TourCard tour={tour} />);
    expect(screen.queryByRole("button")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * Singular "day" for one-day tours.
   */
  it("uses the singular for a one-day tour", async () => {
    await render(<TourCard tour={{ ...tour, durationDays: 1 }} />);
    expect(screen.getByText("Coorg, Karnataka · 1 day")).toBeOnTheScreen();
  });
});
