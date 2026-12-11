import { fireEvent, render, screen } from "@testing-library/react-native";

import { findMockTour } from "@/constants/mockTours";

import SearchSuggestions from "./SearchSuggestions";

const goaTour = findMockTour("goa-beach-hopper")!;

describe("SearchSuggestions", () => {
  const baseProps = {
    query: "goa",
    destinations: [{ name: "North Goa, Goa", tourCount: 1 }],
    tours: [goaTour],
    totalTours: 1,
    onSelectDestination: jest.fn(),
    onSelectTour: jest.fn(),
    onSeeAll: jest.fn(),
  };

  beforeEach(() => jest.clearAllMocks());

  /**
   * @test
   * Both sections render, and each row reports what was picked.
   */
  it("lists destinations and tours and reports selections", async () => {
    await render(<SearchSuggestions {...baseProps} />);

    expect(screen.getByText("Destinations")).toBeOnTheScreen();
    expect(screen.getByText("Tours")).toBeOnTheScreen();
    expect(screen.getByText("₹15,800")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "North Goa, Goa, 1 tour" }));
    expect(baseProps.onSelectDestination).toHaveBeenCalledWith("North Goa, Goa");

    await fireEvent.press(screen.getByTestId("SearchSuggestionsTest-tour-goa-beach-hopper"));
    expect(baseProps.onSelectTour).toHaveBeenCalledWith(goaTour);

    await fireEvent.press(screen.getByText("See all results for “goa” →"));
    expect(baseProps.onSeeAll).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * The matched part of a title is bolded as its own text run.
   */
  it("highlights the matched words", async () => {
    await render(<SearchSuggestions {...baseProps} />);
    // Once in the tour title, twice in "North Goa, Goa".
    expect(screen.getAllByText("Goa", { exact: true })).toHaveLength(3);
  });

  /**
   * @test
   * Keyboard hints are for the desktop dropdown only; the count shows when results were cut.
   */
  it("adapts the footer to the variant and result count", async () => {
    await render(<SearchSuggestions {...baseProps} variant="inline" totalTours={3} />);
    expect(screen.queryByText(/Esc to close/)).not.toBeOnTheScreen();
    expect(screen.getByText("See all 3 results for “goa” →")).toBeOnTheScreen();

    await screen.rerender(<SearchSuggestions {...baseProps} variant="dropdown" />);
    expect(screen.getByText(/Esc to close/)).toBeOnTheScreen();
  });

  /**
   * @test
   * The highlighted row is announced as selected.
   */
  it("marks the active row", async () => {
    await render(<SearchSuggestions {...baseProps} activeIndex={1} />);
    expect(screen.getByTestId("SearchSuggestionsTest-tour-goa-beach-hopper")).toBeSelected();
  });

  /**
   * @test
   * No matches gives guidance instead of an empty panel.
   */
  it("shows an empty state", async () => {
    await render(
      <SearchSuggestions {...baseProps} query="zzz" destinations={[]} tours={[]} totalTours={0} />,
    );
    expect(screen.getByText("No matches for “zzz”")).toBeOnTheScreen();
    expect(screen.queryByText(/See all/)).not.toBeOnTheScreen();
  });
});
