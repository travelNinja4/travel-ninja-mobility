import { act, fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import Login from "./Login";

// Login reads safe-area insets; give the provider fixed metrics so it renders synchronously.
const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

describe("Login", () => {
  /** Base props for Login **/
  const baseProps = {
    onContinueWithPhone: jest.fn(),
    onContinueWithGoogle: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Offers exactly the two sign-in options: mobile number and Google.
   */
  it("renders the phone and Google options", async () => {
    await render(<Login {...baseProps} />);
    expect(screen.getByLabelText("Mobile number, +91")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Continue" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Continue with Google" })).toBeOnTheScreen();
  });

  /**
   * @test
   * Continue stays disabled until the number is valid.
   */
  it("disables Continue until the number is valid", async () => {
    await render(<Login {...baseProps} />);
    const continueButton = screen.getByRole("button", { name: "Continue" });
    expect(continueButton).toBeDisabled();

    await fireEvent.changeText(screen.getByLabelText("Mobile number, +91"), "98765");
    expect(continueButton).toBeDisabled();

    await fireEvent.changeText(screen.getByLabelText("Mobile number, +91"), "9876543210");
    expect(continueButton).toBeEnabled();
  });

  /**
   * @test
   * A complete but invalid number shows an error.
   */
  it("shows an error for a complete invalid number", async () => {
    await render(<Login {...baseProps} />);
    await fireEvent.changeText(screen.getByLabelText("Mobile number, +91"), "1234567890");
    expect(screen.getByText("Enter a valid 10-digit mobile number")).toBeOnTheScreen();
  });

  /**
   * @test
   * Submitting passes the number in E.164 form.
   */
  it("submits the number in E.164 form", async () => {
    await render(<Login {...baseProps} />);
    await fireEvent.changeText(screen.getByLabelText("Mobile number, +91"), "9876543210");
    await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
    expect(baseProps.onContinueWithPhone).toHaveBeenCalledWith("+919876543210");
  });

  /**
   * @test
   * While Google sign-in is in flight, a second tap is ignored.
   */
  it("calls Google sign-in once while it is pending", async () => {
    let finish: () => void = () => {};
    baseProps.onContinueWithGoogle.mockImplementation(
      () => new Promise<void>((resolve) => (finish = resolve)),
    );
    await render(<Login {...baseProps} />);

    const googleButton = screen.getByRole("button", { name: "Continue with Google" });
    await fireEvent.press(googleButton);
    await fireEvent.press(googleButton);
    expect(baseProps.onContinueWithGoogle).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("LoginGoogle-spinner")).toBeOnTheScreen();

    await act(async () => finish());
    expect(screen.queryByTestId("LoginGoogle-spinner")).not.toBeOnTheScreen();
  });
});
