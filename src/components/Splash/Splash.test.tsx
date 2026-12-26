import { act, fireEvent, render, screen } from "@testing-library/react-native";

import Splash from "./Splash";

describe("Splash", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  /**
   * @test
   * Renders the brand name and tagline from the design.
   */
  it("renders the brand name and tagline", async () => {
    await render(<Splash onContinue={jest.fn()} />);
    expect(screen.getByTestId("SplashTest")).toBeOnTheScreen();
    expect(screen.getByText("TravelNinja")).toBeOnTheScreen();
    expect(screen.getByText("Find curated tours. Book in minutes.")).toBeOnTheScreen();
  });

  /**
   * @test
   * Tapping anywhere continues immediately, and the timer doesn't fire it a second time.
   */
  it("continues once on tap", async () => {
    const onContinue = jest.fn();
    await render(<Splash onContinue={onContinue} />);

    await fireEvent.press(screen.getByRole("button"));
    await act(() => jest.runAllTimers());

    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * Continues on its own once autoAdvanceMs has elapsed.
   */
  it("auto-advances after the delay", async () => {
    const onContinue = jest.fn();
    await render(<Splash onContinue={onContinue} autoAdvanceMs={1000} />);

    await act(() => jest.advanceTimersByTime(999));
    expect(onContinue).not.toHaveBeenCalled();

    await act(() => jest.advanceTimersByTime(1));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * With autoAdvanceMs={0} it waits for a tap.
   */
  it("waits for a tap when auto-advance is disabled", async () => {
    const onContinue = jest.fn();
    await render(<Splash onContinue={onContinue} autoAdvanceMs={0} />);

    await act(() => jest.runAllTimers());
    expect(onContinue).not.toHaveBeenCalled();
  });
});
