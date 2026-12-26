import { fireEvent, render, screen } from "@testing-library/react-native";

import { mockTours } from "@/constants/mockTours";

import SavedTourCard from "./SavedTourCard";

const tour = mockTours[0]; // Coorg Weekend Escape, ₹12,500, 3 days, 4.8

describe("SavedTourCard", () => {
  const baseProps = { tour, onPress: jest.fn(), onRemove: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Shows the fields from the design: title, agency, price, plus destination and rating.
   */
  it("renders the tour details", async () => {
    await render(<SavedTourCard {...baseProps} />);
    expect(screen.getByText("Coorg Weekend Escape")).toBeOnTheScreen();
    expect(screen.getByText("Wanderly Travels")).toBeOnTheScreen();
    expect(screen.getByText("Coorg, Karnataka · 3 days")).toBeOnTheScreen();
    expect(screen.getByText(/₹12,500/)).toBeOnTheScreen();
    expect(screen.getByText("4.8")).toBeOnTheScreen();
  });

  /**
   * @test
   * Pressing the card opens the tour.
   */
  it("opens the tour when pressed", async () => {
    await render(<SavedTourCard {...baseProps} />);
    await fireEvent.press(screen.getByRole("button", { name: /^Coorg Weekend Escape,/ }));
    expect(baseProps.onPress).toHaveBeenCalledWith(tour);
  });

  /**
   * @test
   * The heart removes the tour without also opening it.
   */
  it("removes the tour from the heart", async () => {
    await render(<SavedTourCard {...baseProps} />);
    await fireEvent.press(
      screen.getByRole("button", { name: "Remove Coorg Weekend Escape from saved" }),
    );
    expect(baseProps.onRemove).toHaveBeenCalledWith(tour);
    expect(baseProps.onPress).not.toHaveBeenCalled();
  });
});
