import { fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { mockTours } from "@/constants/mockTours";
import { useWindowWidth } from "@/utils/useWindowWidth";

import Favorites from "./Favorites";

jest.mock("@/utils/useWindowWidth", () => ({ useWindowWidth: jest.fn() }));

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

const saved = mockTours.slice(0, 3);

describe("Favorites", () => {
  const baseProps = { onTourPress: jest.fn(), onRemove: jest.fn(), onExplore: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
    (useWindowWidth as jest.Mock).mockReturnValue(390);
  });

  /**
   * @test
   * One card per saved tour, in the order given, with a count.
   */
  it("lists the saved tours", async () => {
    await render(<Favorites {...baseProps} tours={saved} />);
    expect(screen.getByText("3 saved tours")).toBeOnTheScreen();
    for (const tour of saved) {
      expect(screen.getByTestId(`SavedTourCard-${tour.id}`)).toBeOnTheScreen();
    }
    expect(screen.queryByTestId("FavoritesEmpty")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * Opening and removing report the tour.
   */
  it("opens and removes tours", async () => {
    const [tour] = saved;
    await render(<Favorites {...baseProps} tours={saved} />);

    await fireEvent.press(screen.getByTestId(`SavedTourCard-${tour.id}`));
    expect(baseProps.onTourPress).toHaveBeenCalledWith(tour);

    await fireEvent.press(screen.getByRole("button", { name: `Remove ${tour.title} from saved` }));
    expect(baseProps.onRemove).toHaveBeenCalledWith(tour);
  });

  /**
   * @test
   * Saved tours that are loading or failed never read as "nothing saved".
   */
  it("shows loading and errors instead of the empty state", async () => {
    const onRetry = jest.fn();
    await render(<Favorites {...baseProps} tours={[]} loading />);
    expect(screen.getByLabelText("Loading saved tours")).toBeOnTheScreen();
    expect(screen.queryByTestId("FavoritesEmpty")).not.toBeOnTheScreen();

    await render(<Favorites {...baseProps} tours={saved} error="Offline" onRetry={onRetry} />);
    expect(screen.getByText("Offline")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * With nothing saved, an empty state points back to Explore.
   */
  it("shows the empty state", async () => {
    await render(<Favorites {...baseProps} tours={[]} />);
    expect(screen.getByRole("header", { name: "No saved tours yet" })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Explore tours" }));
    expect(baseProps.onExplore).toHaveBeenCalledTimes(1);
  });
});
