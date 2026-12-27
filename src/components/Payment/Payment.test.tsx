import { act, fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ApiError } from "@/utils/apiClient";

import Payment from "./Payment";

// Reads safe-area insets; give the provider fixed metrics so it renders synchronously.
const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

describe("Payment", () => {
  /** Base props for Payment **/
  const baseProps = {
    tourTitle: "Coorg Weekend Escape",
    seats: 2,
    total: 25000,
    method: "upi" as const,
    onChangeMethod: jest.fn(),
    onBack: jest.fn(),
    onPay: jest.fn(),
    onRestart: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Shows the line item, fees, total due and the selected method.
   */
  it("renders the summary", async () => {
    await render(<Payment {...baseProps} />);
    expect(screen.getByText("Coorg Weekend Escape × 2")).toBeOnTheScreen();
    expect(screen.getByText("₹0")).toBeOnTheScreen();
    expect(screen.getAllByText("₹25,000")).toHaveLength(2);
    expect(screen.getByRole("radio", { name: "UPI, GPay, PhonePe, Paytm" })).toBeChecked();
    expect(screen.getByRole("button", { name: "Pay ₹25,000" })).toBeOnTheScreen();
  });

  /**
   * @test
   * Choosing another method reports it.
   */
  it("changes the payment method", async () => {
    await render(<Payment {...baseProps} />);
    await fireEvent.press(screen.getByRole("radio", { name: "Net banking" }));
    expect(baseProps.onChangeMethod).toHaveBeenCalledWith("netbanking");
  });

  /**
   * @test
   * Pay shows a spinner while the payment runs and ignores repeat taps.
   */
  it("pays once while in flight", async () => {
    let finish = () => {};
    const onPay = jest.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    await render(<Payment {...baseProps} onPay={onPay} />);

    await fireEvent.press(screen.getByRole("button", { name: "Pay ₹25,000" }));
    expect(screen.getByTestId("PaymentFooter-button-spinner")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("PaymentFooter-button"));
    await fireEvent.press(screen.getByRole("button", { name: "Back" }));
    expect(onPay).toHaveBeenCalledTimes(1);
    expect(baseProps.onBack).not.toHaveBeenCalled();

    await act(async () => finish());
    expect(screen.queryByTestId("PaymentFooter-button-spinner")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * A failed payment shows why and can be tried again.
   */
  it("shows an error when payment fails", async () => {
    const onPay = jest
      .fn()
      .mockRejectedValue(new ApiError("Payments are off", 503, "PAYMENTS_UNAVAILABLE"));
    await render(<Payment {...baseProps} onPay={onPay} />);
    await fireEvent.press(screen.getByRole("button", { name: "Pay ₹25,000" }));
    expect(await screen.findByText("Payments are off")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Pay ₹25,000" }));
    expect(onPay).toHaveBeenCalledTimes(2);
  });

  /**
   * @test
   * Once the seats are released, the only way on is back to the tour.
   */
  it("goes back to the tour when the hold has expired", async () => {
    const onPay = jest.fn().mockRejectedValue(new ApiError("Released", 409, "BOOKING_EXPIRED"));
    await render(<Payment {...baseProps} onPay={onPay} />);
    await fireEvent.press(screen.getByRole("button", { name: "Pay ₹25,000" }));
    expect(await screen.findByText("Released")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: /^Pay/ })).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Back to tour" }));
    expect(baseProps.onRestart).toHaveBeenCalledTimes(1);
  });
});
