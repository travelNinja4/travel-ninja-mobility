import { fireEvent, render, screen } from "@testing-library/react-native";
import { Text } from "react-native";

import Button from "./Button";

describe("Button", () => {
  /** Base props for Button **/
  const baseProps = {
    label: "Continue",
    onPress: jest.fn(),
  };

  beforeEach(() => {
    baseProps.onPress.mockClear();
  });

  /**
   * @test
   * Renders the label as an accessible button.
   */
  it("renders the label", async () => {
    await render(<Button {...baseProps} />);
    expect(screen.getByRole("button", { name: "Continue" })).toBeOnTheScreen();
    expect(screen.getByText("Continue")).toBeOnTheScreen();
  });

  /**
   * @test
   * The danger variant renders and responds like any other button.
   */
  it("supports the danger variant", async () => {
    await render(<Button {...baseProps} label="Request cancellation" variant="danger" />);
    await fireEvent.press(screen.getByRole("button", { name: "Request cancellation" }));
    expect(baseProps.onPress).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * Calls onPress when tapped.
   */
  it("calls onPress", async () => {
    await render(<Button {...baseProps} />);
    await fireEvent.press(screen.getByRole("button"));
    expect(baseProps.onPress).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * The ghost variant renders the brand-coloured label on a transparent button.
   */
  it("renders the ghost variant", async () => {
    await render(<Button {...baseProps} variant="ghost" label="Back to explore" />);
    await fireEvent.press(screen.getByRole("button", { name: "Back to explore" }));
    expect(screen.getByText("Back to explore")).toHaveStyle({ color: "#245c46" });
    expect(baseProps.onPress).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * A disabled button is marked disabled and ignores taps.
   */
  it("ignores taps when disabled", async () => {
    await render(<Button {...baseProps} disabled />);
    await fireEvent.press(screen.getByRole("button"));
    expect(screen.getByRole("button")).toBeDisabled();
    expect(baseProps.onPress).not.toHaveBeenCalled();
  });

  /**
   * @test
   * While loading, the spinner replaces the content and taps are ignored.
   */
  it("shows a spinner and blocks taps while loading", async () => {
    await render(
      <Button {...baseProps} loading leftIcon={<Text>left</Text>} rightIcon={<Text>right</Text>} />,
    );
    expect(screen.getByTestId("ButtonTest-spinner")).toBeOnTheScreen();
    expect(screen.queryByText("left")).not.toBeOnTheScreen();
    expect(screen.queryByText("right")).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button"));
    expect(baseProps.onPress).not.toHaveBeenCalled();
  });

  /**
   * @test
   * Renders the left icon next to the label.
   */
  it("renders the left icon", async () => {
    await render(<Button {...baseProps} variant="secondary" leftIcon={<Text>left</Text>} />);
    expect(screen.getByText("left")).toBeOnTheScreen();
  });

  /**
   * @test
   * Renders the right icon next to the label.
   */
  it("renders the right icon", async () => {
    await render(<Button {...baseProps} rightIcon={<Text>right</Text>} />);
    expect(screen.getByText("right")).toBeOnTheScreen();
  });

  /**
   * @test
   * Renders icons on both sides of the label in order.
   */
  it("renders left and right icons around the label", async () => {
    await render(
      <Button {...baseProps} leftIcon={<Text>left</Text>} rightIcon={<Text>right</Text>} />,
    );
    const texts = screen.getAllByText(/left|Continue|right/).map((n) => n.props.children);
    expect(texts).toEqual(["left", "Continue", "right"]);
  });
});
