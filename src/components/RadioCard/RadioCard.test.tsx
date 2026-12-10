import { fireEvent, render, screen } from "@testing-library/react-native";

import RadioCard from "./RadioCard";

describe("RadioCard", () => {
  /** Base props for RadioCard **/
  const baseProps = {
    title: "UPI",
    description: "GPay, PhonePe, Paytm",
    selected: false,
    onPress: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Renders the title and description as one radio option.
   */
  it("renders the option", async () => {
    await render(<RadioCard {...baseProps} />);
    expect(screen.getByText("UPI")).toBeOnTheScreen();
    expect(screen.getByText("GPay, PhonePe, Paytm")).toBeOnTheScreen();
    expect(screen.getByRole("radio", { name: "UPI, GPay, PhonePe, Paytm" })).not.toBeChecked();
  });

  /**
   * @test
   * Reflects the selected state and fires onPress when tapped.
   */
  it("is selectable", async () => {
    await render(<RadioCard {...baseProps} selected />);
    const radio = screen.getByRole("radio");
    expect(radio).toBeChecked();
    await fireEvent.press(radio);
    expect(baseProps.onPress).toHaveBeenCalledTimes(1);
  });
});
