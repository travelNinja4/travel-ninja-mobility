import { fireEvent, render, screen } from "@testing-library/react-native";

import { phoneCountry } from "@/constants/phoneCountry";

import PhoneInput from "./PhoneInput";

describe("PhoneInput", () => {
  /** Base props for PhoneInput **/
  const baseProps = {
    country: phoneCountry,
    value: "",
    onChangeText: jest.fn(),
  };

  beforeEach(() => {
    baseProps.onChangeText.mockClear();
  });

  /**
   * @test
   * Renders the label, the country prefix and the input.
   */
  it("renders the label and dial code", async () => {
    await render(<PhoneInput {...baseProps} />);
    expect(screen.getByText("Mobile number")).toBeOnTheScreen();
    expect(screen.getByText("+91", { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByLabelText("Mobile number, +91")).toBeOnTheScreen();
  });

  /**
   * @test
   * Uses the phone keyboard and national-number autofill.
   */
  it("presets the phone keyboard and autofill", async () => {
    await render(<PhoneInput {...baseProps} />);
    const input = screen.getByLabelText("Mobile number, +91");
    expect(input).toHaveProp("keyboardType", "phone-pad");
    expect(input).toHaveProp("autoComplete", "tel-national");
  });

  /**
   * @test
   * Typed or pasted text is reduced to national digits before reaching the parent.
   */
  it("passes sanitised digits to onChangeText", async () => {
    await render(<PhoneInput {...baseProps} />);
    await fireEvent.changeText(screen.getByLabelText("Mobile number, +91"), "+91 98765-43210");
    expect(baseProps.onChangeText).toHaveBeenCalledWith("9876543210");
  });

  /**
   * @test
   * Shows the error message when one is given.
   */
  it("renders the error", async () => {
    await render(<PhoneInput {...baseProps} error="Enter a valid number" />);
    expect(screen.getByText("Enter a valid number")).toBeOnTheScreen();
  });
});
