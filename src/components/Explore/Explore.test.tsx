import { render as rtlRender, screen } from "@testing-library/react-native";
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
