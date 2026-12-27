import { fireEvent, render, screen } from "@testing-library/react-native";

import LoadStatus from "./LoadStatus";

describe("LoadStatus", () => {
  /** Base props for LoadStatus **/
  const baseProps = { label: "Loading your trips", onRetry: jest.fn() };

  /**
   * @test
   * Says what is loading, with nothing to press.
   */
  it("shows a spinner while loading", async () => {
    await render(<LoadStatus {...baseProps} />);
    expect(screen.getByLabelText("Loading your trips")).toBeOnTheScreen();
    expect(screen.queryByRole("button")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * A failure replaces the spinner and can be retried.
   */
  it("shows the error with a retry", async () => {
    await render(<LoadStatus {...baseProps} error="You're offline." />);
    expect(screen.getByText("You're offline.")).toBeOnTheScreen();
    expect(screen.queryByLabelText("Loading your trips")).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Try again" }));
    expect(baseProps.onRetry).toHaveBeenCalledTimes(1);
  });
});
