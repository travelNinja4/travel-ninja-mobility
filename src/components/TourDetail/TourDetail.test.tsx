import { fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { mockTours } from "@/constants/mockTours";
import { useFavoritesStore } from "@/store/favorites";
import { useWindowWidth } from "@/utils/useWindowWidth";

import TourDetail from "./TourDetail";

jest.mock("@/utils/useWindowWidth", () => ({ useWindowWidth: jest.fn() }));

const mockWindow = (width: number) => (useWindowWidth as jest.Mock).mockReturnValue(width);

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

const tour = mockTours[0]; // Coorg Weekend Escape

describe("TourDetail", () => {
  const baseProps = { tour, onBack: jest.fn(), onSelectSeats: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
    useFavoritesStore.getState().reset();
  });

  /**
   * @test
   * Every section the agency fills in is shown.
   */
  it("renders the tour's details", async () => {
    mockWindow(390);
    await render(<TourDetail {...baseProps} />);

    expect(screen.getByRole("header", { name: "Coorg Weekend Escape" })).toBeOnTheScreen();
    expect(screen.getByText("Nature · Coorg, Karnataka")).toBeOnTheScreen();
    expect(screen.getByText("4.8 (42 reviews)")).toBeOnTheScreen();
    expect(screen.getByText("4 seats left")).toBeOnTheScreen();
    expect(screen.getByText("Priya Nair")).toBeOnTheScreen();

    expect(screen.getByText("3 days")).toBeOnTheScreen();
    expect(screen.getByText("15 Jan 2027")).toBeOnTheScreen();
    expect(screen.getByText("17 Jan 2027")).toBeOnTheScreen();
    expect(screen.getByText("16 seats")).toBeOnTheScreen();

    expect(screen.getByText(tour.description)).toBeOnTheScreen();
    expect(screen.getByText("Arrival & plantation walk")).toBeOnTheScreen();
    expect(screen.getByText("2 nights homestay")).toBeOnTheScreen();
    expect(screen.getByText("Travel to Coorg")).toBeOnTheScreen();
    expect(screen.getByText(tour.cancellationPolicy)).toBeOnTheScreen();
  });

  /**
   * @test
   * What the agency left empty is left out, and a tour without dates can't be booked.
   */
  it("copes with missing details", async () => {
    mockWindow(390);
    await render(
      <TourDetail
        {...baseProps}
        tour={{
          ...tour,
          category: null,
          agency: null,
          guideName: null,
          description: null,
          cancellationPolicy: null,
          reviewCount: undefined,
          departureDate: null,
          returnDate: null,
          gallery: [],
          itinerary: [],
          inclusions: [],
          exclusions: [],
        }}
      />,
    );
    expect(screen.getByText("Coorg, Karnataka")).toBeOnTheScreen();
    expect(screen.getAllByText("To be announced")).toHaveLength(2);
    expect(screen.queryByText(/null|undefined|Hosted by|Guide/)).not.toBeOnTheScreen();
    for (const name of ["About", "Itinerary", "What's included", "Cancellation policy"]) {
      expect(screen.queryByRole("header", { name })).not.toBeOnTheScreen();
    }
    expect(screen.getByRole("button", { name: "Dates coming soon" })).toBeDisabled();
  });

  /**
   * @test
   * Phone: bottom bar CTA, passing the tour to the handler.
   */
  it("books from the bottom bar on phones", async () => {
    mockWindow(390);
    await render(<TourDetail {...baseProps} />);

    expect(screen.getByText("₹12,500")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Select seats" }));
    expect(baseProps.onSelectSeats).toHaveBeenCalledWith(tour);
  });

  /**
   * @test
   * Wide web: the side card replaces the bar and shows the date range.
   */
  it("books from the side card on wide windows", async () => {
    mockWindow(1440);
    await render(<TourDetail {...baseProps} />);

    expect(screen.getByText("15 Jan 2027 – 17 Jan 2027")).toBeOnTheScreen();
    expect(screen.getAllByRole("button", { name: "Select seats" })).toHaveLength(1);
  });

  /**
   * @test
   * Back and save live in the gallery overlay; save goes to the favourites store.
   */
  it("goes back and toggles save", async () => {
    mockWindow(390);
    await render(<TourDetail {...baseProps} />);

    await fireEvent.press(screen.getByRole("button", { name: "Back" }));
    expect(baseProps.onBack).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByRole("button", { name: "Save tour" }));
    expect(screen.getByRole("button", { name: "Remove from saved" })).toBeSelected();
    expect(useFavoritesStore.getState().savedAt).toHaveProperty(tour.id);

    await fireEvent.press(screen.getByRole("button", { name: "Remove from saved" }));
    expect(useFavoritesStore.getState().savedAt).not.toHaveProperty(tour.id);
  });

  /**
   * @test
   * A tour saved elsewhere (e.g. from Explore) opens already hearted.
   */
  it("shows a tour saved elsewhere as saved", async () => {
    mockWindow(390);
    useFavoritesStore.getState().toggleFavorite(tour.id);
    await render(<TourDetail {...baseProps} />);
    expect(screen.getByRole("button", { name: "Remove from saved" })).toBeSelected();
  });

  /**
   * @test
   * One thumbnail per gallery photo.
   */
  it("shows a thumbnail per photo", async () => {
    mockWindow(390);
    await render(<TourDetail {...baseProps} />);
    expect(screen.getAllByRole("button", { name: /^Show photo/ })).toHaveLength(
      tour.gallery.length,
    );
  });
});
