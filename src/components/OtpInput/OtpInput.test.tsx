import { fireEvent, render, screen } from "@testing-library/react-native";

import OtpInput from "./OtpInput";

describe("OtpInput", () => {
  /** Base props for OtpInput **/
  const baseProps = {
    value: "",
    onChangeText: jest.fn(),
    onComplete: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Exposes one labelled input with the number pad and one-time-code autofill.
   */
  it("renders an accessible code input", async () => {
    await render(<OtpInput {...baseProps} />);
    const input = screen.getByLabelText("Verification code, 6 digits");
    expect(input).toBeOnTheScreen();
    expect(input).toHaveProp("keyboardType", "number-pad");
    expect(input).toHaveProp("textContentType", "oneTimeCode");
  });

  /**
   * @test
   * Draws each entered digit in its own box.
   */
  it("shows the entered digits", async () => {
    await render(<OtpInput {...baseProps} value="123" />);
    expect(screen.getByText("1", { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByText("3", { includeHiddenElements: true })).toBeOnTheScreen();
  });

  /**
   * @test
   * Pasted text is reduced to digits, and a partial code doesn't complete.
   */
  it("keeps only digits", async () => {
    await render(<OtpInput {...baseProps} />);
    await fireEvent.changeText(screen.getByLabelText("Verification code, 6 digits"), "12-3a");
    expect(baseProps.onChangeText).toHaveBeenCalledWith("123");
    expect(baseProps.onComplete).not.toHaveBeenCalled();
  });

  /**
   * @test
   * A full code, typed or pasted from an SMS, fires onComplete with just the digits.
   */
  it("completes when a full code arrives", async () => {
    await render(<OtpInput {...baseProps} />);
    await fireEvent.changeText(
      screen.getByLabelText("Verification code, 6 digits"),
      "Your code is 000000",
    );
    expect(baseProps.onChangeText).toHaveBeenCalledWith("000000");
    expect(baseProps.onComplete).toHaveBeenCalledWith("000000");
  });
});
