import { fireEvent, render, screen } from "@testing-library/react-native";

import QuantityStepper from "./QuantityStepper";

describe("QuantityStepper", () => {
  /** Base props for QuantityStepper **/
  const baseProps = {
    label: "Seats",
    value: 2,
    min: 1,
    max: 4,
    onChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Shows the value and steps it up and down.
   */
  it("increments and decrements", async () => {
    await render(<QuantityStepper {...baseProps} />);
    expect(screen.getByTestId("QuantityStepperTest-value")).toHaveTextContent("2");

    await fireEvent.press(screen.getByRole("button", { name: "More seats" }));
    expect(baseProps.onChange).toHaveBeenLastCalledWith(3);

    await fireEvent.press(screen.getByRole("button", { name: "Fewer seats" }));
    expect(baseProps.onChange).toHaveBeenLastCalledWith(1);
  });

  /**
   * @test
   * At the minimum the minus button is disabled and does nothing.
   */
  it("stops at the minimum", async () => {
    await render(<QuantityStepper {...baseProps} value={1} />);
    const minus = screen.getByRole("button", { name: "Fewer seats" });
    expect(minus).toBeDisabled();
    await fireEvent.press(minus);
    expect(baseProps.onChange).not.toHaveBeenCalled();
  });

  /**
   * @test
   * At the maximum the plus button is disabled and does nothing.
   */
  it("stops at the maximum", async () => {
    await render(<QuantityStepper {...baseProps} value={4} />);
    const plus = screen.getByRole("button", { name: "More seats" });
    expect(plus).toBeDisabled();
    await fireEvent.press(plus);
    expect(baseProps.onChange).not.toHaveBeenCalled();
  });

  /**
   * @test
   * Screen-reader increment and decrement actions change the value.
   */
  it("supports accessibility actions", async () => {
    await render(<QuantityStepper {...baseProps} />);
    const stepper = screen.getByTestId("QuantityStepperTest");
    await fireEvent(stepper, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
    expect(baseProps.onChange).toHaveBeenLastCalledWith(3);
    await fireEvent(stepper, "accessibilityAction", { nativeEvent: { actionName: "decrement" } });
    expect(baseProps.onChange).toHaveBeenLastCalledWith(1);
  });
});
