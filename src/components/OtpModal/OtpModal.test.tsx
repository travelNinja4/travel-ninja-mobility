import { act, fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { otp } from "@/constants/otp";
import { ApiError } from "@/utils/apiClient";

import OtpModal from "./OtpModal";

// The sheet pads for the home indicator; fixed metrics let it render synchronously.
const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

const CODE_LABEL = "Verification code, 6 digits";

describe("OtpModal", () => {
  /** Base props for OtpModal **/
  const baseProps = {
    visible: true,
    phoneLabel: "+91 98765 43210",
    onVerify: jest.fn(() => Promise.resolve()),
    onResend: jest.fn(() => Promise.resolve()),
    onClose: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  /**
   * @test
   * Shows the title, the number the code went to and the code field.
   */
  it("renders the prompt for the given number", async () => {
    await render(<OtpModal {...baseProps} />);
    expect(screen.getByText("Enter verification code")).toBeOnTheScreen();
    expect(screen.getByText("+91 98765 43210")).toBeOnTheScreen();
    expect(screen.getByLabelText(CODE_LABEL)).toBeOnTheScreen();
  });

  /**
   * @test
   * Renders nothing while hidden.
   */
  it("renders nothing when not visible", async () => {
    await render(<OtpModal {...baseProps} visible={false} />);
    expect(screen.queryByText("Enter verification code")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * Verify stays disabled until every digit is in; a full code verifies on its own.
   */
  it("verifies once the code is complete", async () => {
    await render(<OtpModal {...baseProps} />);
    const verifyButton = screen.getByRole("button", { name: "Verify" });
    expect(verifyButton).toBeDisabled();

    await fireEvent.changeText(screen.getByLabelText(CODE_LABEL), "123");
    expect(baseProps.onVerify).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText(CODE_LABEL), "123456");
    expect(baseProps.onVerify).toHaveBeenCalledWith("123456");
  });

  /**
   * @test
   * A rejected verify shows its message and clears the code for another try.
   */
  it("shows a verify error and clears the code", async () => {
    baseProps.onVerify.mockRejectedValueOnce(new Error("That code is incorrect."));
    await render(<OtpModal {...baseProps} />);
    await fireEvent.changeText(screen.getByLabelText(CODE_LABEL), "111111");

    expect(screen.getByText("That code is incorrect.")).toBeOnTheScreen();
    expect(screen.getByLabelText(CODE_LABEL)).toHaveProp("value", "");
  });

  /**
   * @test
   * Resend is locked for the cooldown, then sends a new code and restarts the timer.
   */
  it("unlocks resend after the cooldown", async () => {
    jest.useFakeTimers();
    await render(<OtpModal {...baseProps} />);
    expect(screen.getByText(`Resend in ${otp.resendCooldownSeconds}s`)).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Resend code" })).not.toBeOnTheScreen();

    await act(async () => {
      jest.advanceTimersByTime(otp.resendCooldownSeconds * 1000);
    });
    await fireEvent.press(screen.getByRole("button", { name: "Resend code" }));

    expect(baseProps.onResend).toHaveBeenCalledTimes(1);
    expect(screen.getByText("A new code is on its way.")).toBeOnTheScreen();
    expect(screen.getByText(`Resend in ${otp.resendCooldownSeconds}s`)).toBeOnTheScreen();
  });

  /**
   * @test
   * The last allowed wrong try locks the code until a new one is sent.
   */
  it("locks the code after too many wrong tries, until resend", async () => {
    jest.useFakeTimers();
    await render(<OtpModal {...baseProps} />);
    const enter = (code: string) => fireEvent.changeText(screen.getByLabelText(CODE_LABEL), code);
    for (let i = 0; i < otp.maxAttempts; i += 1) {
      expect(screen.getByLabelText(CODE_LABEL)).toHaveProp("editable", true);
      baseProps.onVerify.mockRejectedValueOnce(new ApiError("Wrong code", 401, "INVALID_OTP"));
      await enter("111111");
    }
    expect(screen.getByText(/Tap Resend code to get a new one/)).toBeOnTheScreen();
    expect(screen.getByLabelText(CODE_LABEL)).toHaveProp("editable", false);

    await act(async () => {
      jest.advanceTimersByTime(otp.resendCooldownSeconds * 1000);
    });
    await fireEvent.press(screen.getByRole("button", { name: "Resend code" }));
    await enter("123456");
    expect(baseProps.onVerify).toHaveBeenLastCalledWith("123456");
  });

  /**
   * @test
   * When the API blocks further tries, neither verifying nor resending is offered.
   */
  it("stops verifying when the API reports too many attempts", async () => {
    baseProps.onVerify.mockRejectedValueOnce(
      new ApiError("Try again later", 429, "TOO_MANY_OTP_ATTEMPTS"),
    );
    await render(<OtpModal {...baseProps} />);
    await fireEvent.changeText(screen.getByLabelText(CODE_LABEL), "111111");
    expect(screen.getByText("Try again later")).toBeOnTheScreen();
    expect(screen.getByLabelText(CODE_LABEL)).toHaveProp("editable", false);
    expect(screen.getByRole("button", { name: "Verify" })).toBeDisabled();
    expect(screen.queryByText("Didn't get it?")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * The close button, the backdrop and "Change" all dismiss.
   */
  it("closes from the close button, backdrop and Change link", async () => {
    await render(<OtpModal {...baseProps} />);
    await fireEvent.press(screen.getByTestId("OtpModalTest-close"));
    await fireEvent.press(
      screen.getByTestId("OtpModalTest-backdrop", { includeHiddenElements: true }),
    );
    await fireEvent.press(screen.getByRole("link", { name: "Change" }));
    expect(baseProps.onClose).toHaveBeenCalledTimes(3);
  });
});
