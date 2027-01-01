import { act, fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ApiError } from "@/utils/apiClient";

import Login from "./Login";

// Stands in for Google's own button and popup: pressing it hands over an ID token.
jest.mock("@/components/GoogleButton", () => {
  const { Button } = jest.requireActual("react-native");
  return function MockGoogleButton({ onIdToken, loading }: Record<string, any>) {
    return (
      <Button
        title={loading ? "Google is loading" : "Continue with Google"}
        onPress={() => onIdToken("id-token")}
      />
    );
  };
});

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
    onSendOtp: jest.fn(() => Promise.resolve()),
    onVerifyOtp: jest.fn(() => Promise.resolve()),
    onGoogleIdToken: jest.fn((_idToken: string) => Promise.resolve()),
    onCancelGoogle: jest.fn(),
  };

  const sendCodeTo = async (digits: string) => {
    await fireEvent.changeText(screen.getByLabelText("Mobile number, +91"), digits);
    await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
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
   * Continue sends a code for the national number and opens the code modal.
   */
  it("sends a code and opens the code modal", async () => {
    await render(<Login {...baseProps} />);
    expect(screen.queryByText("Enter verification code")).not.toBeOnTheScreen();

    await sendCodeTo("9876543210");
    expect(baseProps.onSendOtp).toHaveBeenCalledWith("9876543210");
    expect(screen.getByText("Enter verification code")).toBeOnTheScreen();
    expect(screen.getByText("+91 98765 43210")).toBeOnTheScreen();
  });

  /**
   * @test
   * A failed send shows the API's message under the number and keeps the modal closed.
   */
  it("shows a send error under the number", async () => {
    baseProps.onSendOtp.mockRejectedValueOnce(new Error("We couldn't find an account."));
    await render(<Login {...baseProps} />);
    await sendCodeTo("9876543210");

    expect(screen.getByText("We couldn't find an account.")).toBeOnTheScreen();
    expect(screen.queryByText("Enter verification code")).not.toBeOnTheScreen();

    // Editing the number clears the stale error.
    await fireEvent.changeText(screen.getByLabelText("Mobile number, +91"), "987654321");
    expect(screen.queryByText("We couldn't find an account.")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * A number still on its resend cooldown already has a code, so the modal opens for it.
   */
  it("opens the code modal when a code was just sent", async () => {
    baseProps.onSendOtp.mockRejectedValueOnce(
      new ApiError("Please wait", 429, "OTP_RESEND_COOLDOWN", 42),
    );
    await render(<Login {...baseProps} />);
    await sendCodeTo("9876543210");
    expect(screen.getByText("Enter verification code")).toBeOnTheScreen();
    expect(screen.getByText("Resend in 42s")).toBeOnTheScreen();
  });

  /**
   * @test
   * A full code verifies against the number it was sent to.
   */
  it("verifies the entered code for that number", async () => {
    await render(<Login {...baseProps} />);
    await sendCodeTo("9876543210");
    await fireEvent.changeText(screen.getByLabelText("Verification code, 6 digits"), "000000");
    expect(baseProps.onVerifyOtp).toHaveBeenCalledWith("9876543210", "000000");
  });

  /**
   * @test
   * While a Google login is in flight, a second token is ignored.
   */
  it("logs in with Google once while it is pending", async () => {
    let finish: () => void = () => {};
    baseProps.onGoogleIdToken.mockImplementationOnce(
      () => new Promise<void>((resolve) => (finish = resolve)),
    );
    await render(<Login {...baseProps} />);

    await fireEvent.press(screen.getByRole("button", { name: "Continue with Google" }));
    await fireEvent.press(screen.getByRole("button", { name: "Google is loading" }));
    expect(baseProps.onGoogleIdToken).toHaveBeenCalledTimes(1);
    expect(baseProps.onGoogleIdToken).toHaveBeenCalledWith("id-token");

    await act(async () => finish());
    expect(screen.getByRole("button", { name: "Continue with Google" })).toBeOnTheScreen();
  });

  /**
   * @test
   * A failed Google login shows its message.
   */
  it("shows a Google sign-in error", async () => {
    baseProps.onGoogleIdToken.mockRejectedValueOnce(new Error("Not available yet"));
    await render(<Login {...baseProps} />);
    await fireEvent.press(screen.getByRole("button", { name: "Continue with Google" }));
    expect(screen.getByText("Not available yet")).toBeOnTheScreen();
  });

  /**
   * @test
   * A new Google account asks for a mobile number, with a way back.
   */
  it("asks a new Google account for a mobile number", async () => {
    await render(<Login {...baseProps} googleAccount={{ email: "asha@gmail.com" }} />);
    expect(screen.getByText(/asha@gmail.com/)).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Continue with Google" })).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Log in another way" }));
    expect(baseProps.onCancelGoogle).toHaveBeenCalledTimes(1);
  });
});
