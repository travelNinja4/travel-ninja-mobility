import { fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { mockTours } from "@/constants/mockTours";
import { useWindowWidth } from "@/utils/useWindowWidth";

import Explore from "./Explore";
import { getGridMetrics } from "./Explore.styles";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@/utils/useWindowWidth", () => ({ useWindowWidth: jest.fn() }));

const mockWindow = (width: number) => (useWindowWidth as jest.Mock).mockReturnValue(width);

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

describe("Explore", () => {
  /**
   * @test
   * Phone: brand row with greeting and the heart/bell actions, then every tour card.
   */
  it("renders the phone header and all tour cards", async () => {
    mockWindow(390);
    await render(<Explore tours={mockTours} firstName="Sneha" />);

    expect(screen.getByText("TravelNinja")).toBeOnTheScreen();
    expect(screen.getByText("Hi, Sneha")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Saved tours" })).toBeOnTheScreen();
    expect(screen.getByText("Featured tours")).toBeOnTheScreen();
    for (const tour of mockTours) {
      expect(screen.getByTestId(`TourCard-${tour.id}`)).toBeOnTheScreen();
    }
  });

  /**
   * @test
   * Wide web: the nav header owns brand and actions, so the screen shows a greeting heading instead.
   */
  it("shows a greeting heading instead of the brand row on wide windows", async () => {
    mockWindow(1440);
    await render(<Explore tours={mockTours} firstName="Sneha" />);

    expect(screen.getByRole("header", { name: "Hi, Sneha" })).toBeOnTheScreen();
    expect(screen.queryByText("TravelNinja")).not.toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Saved tours" })).not.toBeOnTheScreen();
  });

  /**
   * @test
   * Empty list shows a message rather than a blank screen.
   */
  it("shows an empty state", async () => {
    mockWindow(390);
    await render(<Explore tours={[]} />);
    expect(screen.getByText("No featured tours right now.")).toBeOnTheScreen();
  });
});

describe("Explore search", () => {
  const typeQuery = async (text: string) => {
    const input = screen.getByLabelText("Search tours");
    await fireEvent(input, "focus");
    await fireEvent.changeText(input, text);
    return input;
  };

  /**
   * @test
   * Phone: suggestions replace the grid while typing.
   */
  it("shows suggestions in place of the grid on phones", async () => {
    mockWindow(390);
    await render(<Explore tours={mockTours} />);
    await typeQuery("goa");

    expect(screen.getByTestId("SearchSuggestionsTest")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "North Goa, Goa, 1 tour" })).toBeOnTheScreen();
    expect(screen.queryByTestId("TourCard-coorg-weekend-escape")).not.toBeOnTheScreen();
    expect(screen.queryByText("Featured tours")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * Submitting filters the grid; clearing brings back the featured tours.
   */
  it("filters the grid on submit and resets on clear", async () => {
    mockWindow(390);
    await render(<Explore tours={mockTours} />);
    const input = await typeQuery("rajasthan");
    await fireEvent(input, "submitEditing");

    expect(screen.queryByTestId("SearchSuggestionsTest")).not.toBeOnTheScreen();
    expect(screen.getByText("Results for “rajasthan”")).toBeOnTheScreen();
    expect(screen.getByText("2 tours")).toBeOnTheScreen();
    expect(screen.getByTestId("TourCard-pink-city-heritage-walk")).toBeOnTheScreen();
    expect(screen.queryByTestId("TourCard-goa-beach-hopper")).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Clear search results" }));
    expect(screen.getByText("Featured tours")).toBeOnTheScreen();
    expect(screen.getByTestId("TourCard-goa-beach-hopper")).toBeOnTheScreen();
  });

  /**
   * @test
   * Picking a destination filters to that destination and fills the field.
   */
  it("filters by a picked destination", async () => {
    mockWindow(390);
    await render(<Explore tours={mockTours} />);
    await typeQuery("goa");
    await fireEvent.press(screen.getByRole("button", { name: "North Goa, Goa, 1 tour" }));

    expect(screen.getByText("Tours in North Goa, Goa")).toBeOnTheScreen();
    expect(screen.getByLabelText("Search tours")).toHaveDisplayValue("North Goa, Goa");
    expect(screen.getByTestId("TourCard-goa-beach-hopper")).toBeOnTheScreen();
    expect(screen.queryByTestId("TourCard-coorg-weekend-escape")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * Picking a tour opens it.
   */
  it("opens a suggested tour", async () => {
    mockWindow(390);
    const onTourPress = jest.fn();
    await render(<Explore tours={mockTours} onTourPress={onTourPress} />);
    await typeQuery("goa");
    await fireEvent.press(screen.getByTestId("SearchSuggestionsTest-tour-goa-beach-hopper"));

    expect(onTourPress).toHaveBeenCalledWith(expect.objectContaining({ id: "goa-beach-hopper" }));
  });

  /**
   * @test
   * Arrow keys move the highlight and Enter opens the highlighted row; Escape closes.
   */
  it("supports keyboard navigation", async () => {
    mockWindow(390);
    const onTourPress = jest.fn();
    await render(<Explore tours={mockTours} onTourPress={onTourPress} />);
    const input = await typeQuery("goa");
    const press = (key: string) =>
      fireEvent(input, "keyPress", { nativeEvent: { key }, preventDefault: jest.fn() });

    await press("ArrowDown");
    await press("ArrowDown");
    expect(screen.getByTestId("SearchSuggestionsTest-tour-goa-beach-hopper")).toBeSelected();

    await fireEvent(input, "submitEditing");
    expect(onTourPress).toHaveBeenCalledWith(expect.objectContaining({ id: "goa-beach-hopper" }));

    await typeQuery("goa b");
    await press("Escape");
    expect(screen.queryByTestId("SearchSuggestionsTest")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * No results after submitting shows a message, not a blank page.
   */
  it("shows an empty results message", async () => {
    mockWindow(390);
    await render(<Explore tours={mockTours} />);
    const input = await typeQuery("zzz");
    await fireEvent(input, "submitEditing");
    expect(
      screen.getByText("No tours match your search. Try a different place or agency."),
    ).toBeOnTheScreen();
  });
});

describe("getGridMetrics", () => {
  /**
   * @test
   * One column on phones, more as the window grows, never more than four.
   */
  it.each([
    [360, 1],
    [430, 1],
    [768, 2],
    [1024, 3],
    [1440, 4],
    [2560, 4],
  ])("width %p gives %p column(s)", (width, columns) => {
    expect(getGridMetrics(width).columns).toBe(columns);
  });

  /**
   * @test
   * Cards plus gaps exactly fill the content width, and the grid stops growing past its cap.
   */
  it("fills the row exactly", () => {
    const { columns, cardWidth, gap, paddingHorizontal } = getGridMetrics(1280);
    expect(cardWidth * columns + gap * (columns - 1)).toBeCloseTo(1280 - paddingHorizontal * 2);

    const huge = getGridMetrics(3000);
    expect(huge.cardWidth * huge.columns + huge.gap * (huge.columns - 1)).toBeCloseTo(
      1600 - huge.paddingHorizontal * 2,
    );
  });
});
