import { act, fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { mockTours } from "@/constants/mockTours";
import { fetchTours, fetchTourSuggestions } from "@/utils/toursApi";
import { useWindowWidth } from "@/utils/useWindowWidth";

import Explore from "./Explore";
import { getGridMetrics } from "./Explore.styles";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@/utils/useWindowWidth", () => ({ useWindowWidth: jest.fn() }));
jest.mock("@/utils/toursApi");

const fetchToursMock = jest.mocked(fetchTours);
const fetchSuggestionsMock = jest.mocked(fetchTourSuggestions);
const matching = (query: string) =>
  mockTours.filter((tour) =>
    [tour.title, tour.destination, tour.category, tour.agency].some((text) =>
      text.toLowerCase().includes(query.toLowerCase()),
    ),
  );

beforeEach(() => {
  fetchToursMock.mockReset();
  fetchToursMock.mockImplementation(async ({ query = "", offset, limit }) =>
    matching(query).slice(offset, offset + limit),
  );
  fetchSuggestionsMock.mockReset();
  fetchSuggestionsMock.mockImplementation(async (query) => ({
    destinations: [...new Set(matching(query).map((tour) => tour.destination))]
      .filter((name) => name.toLowerCase().includes(query.toLowerCase()))
      .map((name) => ({ name, tourCount: 1 })),
    tours: matching(query),
  }));
});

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
    await render(<Explore firstName="Sneha" />);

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
    await render(<Explore firstName="Sneha" />);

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
    fetchToursMock.mockResolvedValue([]);
    await render(<Explore />);
    expect(await screen.findByText("No featured tours right now.")).toBeOnTheScreen();
  });
});

describe("Explore search", () => {
  const typeQuery = async (text: string) => {
    const input = screen.getByLabelText("Search tours");
    await fireEvent(input, "focus");
    await fireEvent.changeText(input, text);
    // Let the debounce pass and the suggestions arrive.
    await act(() => new Promise((resolve) => setTimeout(resolve, 350)));
    return input;
  };

  /**
   * @test
   * Phone: suggestions replace the grid while typing.
   */
  it("shows suggestions in place of the grid on phones", async () => {
    mockWindow(390);
    await render(<Explore />);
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
    await render(<Explore />);
    const input = await typeQuery("rajasthan");
    await fireEvent(input, "submitEditing");

    expect(screen.queryByTestId("SearchSuggestionsTest")).not.toBeOnTheScreen();
    expect(screen.getByText("Results for “rajasthan”")).toBeOnTheScreen();
    expect(await screen.findByText("2 tours")).toBeOnTheScreen();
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
    await render(<Explore />);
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
    await render(<Explore onTourPress={onTourPress} />);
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
    await render(<Explore onTourPress={onTourPress} />);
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
    await render(<Explore />);
    const input = await typeQuery("zzz");
    await fireEvent(input, "submitEditing");
    expect(
      await screen.findByText("No tours match your search. Try a different place or agency."),
    ).toBeOnTheScreen();
  });
});

describe("Explore loading", () => {
  const many = Array.from({ length: 30 }, (_, i) => ({ ...mockTours[0], id: String(i) }));
  const page = ({ offset, limit }: { offset: number; limit: number }) =>
    many.slice(offset, offset + limit);
  const scrollToEnd = () => fireEvent(screen.getByTestId("ExploreTest"), "endReached");

  /**
   * @test
   * The next page loads once at the end of the list, skips repeats, and a short page stops paging.
   */
  it("loads pages until a short one", async () => {
    mockWindow(390);
    // One tour was published since page one, so page two starts with a repeat.
    fetchToursMock.mockImplementation(async (args) =>
      args.offset === 0 ? page(args) : [many[23], ...many.slice(24)],
    );
    await render(<Explore />);
    await scrollToEnd();
    await scrollToEnd();

    expect(fetchToursMock.mock.calls.map(([args]) => args.offset)).toEqual([0, 24]);
  });

  /**
   * @test
   * A failed first load offers a retry, which fills the grid.
   */
  it("retries a failed load", async () => {
    mockWindow(390);
    fetchToursMock.mockRejectedValueOnce(new Error("No connection"));
    await render(<Explore />);
    expect(await screen.findByText("No connection")).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByTestId("TourCard-goa-beach-hopper")).toBeOnTheScreen();
    expect(screen.queryByText("No connection")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * A failed next page keeps the tours, and waits for a tap instead of retrying on every scroll.
   */
  it("keeps loaded tours when the next page fails", async () => {
    mockWindow(390);
    fetchToursMock.mockImplementation(async (args) => page(args));
    await render(<Explore />);
    fetchToursMock.mockRejectedValueOnce(new Error("No connection"));
    await scrollToEnd();
    expect(await screen.findByText("No connection")).toBeOnTheScreen();
    expect(screen.getByTestId("TourCard-0")).toBeOnTheScreen();
    await scrollToEnd();
    expect(fetchToursMock).toHaveBeenCalledTimes(2);

    await fireEvent.press(screen.getByTestId("ExploreRetry"));
    expect(fetchToursMock).toHaveBeenLastCalledWith({ query: "", limit: 24, offset: 24 });
  });

  /**
   * @test
   * A slow answer to an earlier search never replaces the results of a newer one.
   */
  it("ignores answers to an earlier search", async () => {
    mockWindow(390);
    let answerGoa = (_: typeof many) => {};
    fetchToursMock.mockImplementation(({ query }) =>
      query === "goa"
        ? new Promise((resolve) => (answerGoa = resolve))
        : Promise.resolve(matching(query ?? "")),
    );
    await render(<Explore />);
    const input = screen.getByLabelText("Search tours");
    await fireEvent.changeText(input, "goa");
    await fireEvent(input, "submitEditing");
    await fireEvent.changeText(input, "coorg");
    await fireEvent(input, "submitEditing");
    await act(() => answerGoa(many));

    expect(screen.getByTestId("TourCard-coorg-weekend-escape")).toBeOnTheScreen();
    expect(screen.queryByTestId("TourCard-0")).not.toBeOnTheScreen();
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
