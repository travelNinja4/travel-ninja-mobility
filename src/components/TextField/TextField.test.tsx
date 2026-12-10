import { fireEvent, render, screen } from "@testing-library/react-native";
import { createRef } from "react";
import type { TextInputInstance } from "react-native";

import TextField from "./TextField";

describe("TextField", () => {
  /** Base props for TextField **/
  const baseProps = {
    label: "Full name",
    value: "",
    onChangeText: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Renders the visible label and an input announced with it.
   */
  it("renders the label and input", async () => {
    await render(<TextField {...baseProps} />);
    expect(screen.getByText("Full name")).toBeOnTheScreen();
    expect(screen.getByLabelText("Full name")).toBeOnTheScreen();
  });

  /**
   * @test
   * Passes typed text to onChangeText.
   */
  it("calls onChangeText", async () => {
    await render(<TextField {...baseProps} />);
    await fireEvent.changeText(screen.getByLabelText("Full name"), "Sneha Krishnan");
    expect(baseProps.onChangeText).toHaveBeenCalledWith("Sneha Krishnan");
  });

  /**
   * @test
   * The prefix is shown inline and included in the input's accessible name.
   */
  it("renders the prefix", async () => {
    await render(<TextField {...baseProps} label="Phone" prefix="+91" />);
    // Hidden from screen readers on purpose: the input's label already says "+91".
    expect(screen.getByText("+91", { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByLabelText("Phone, +91")).toBeOnTheScreen();
  });

  /**
   * @test
   * Multiline fields grow with their content and align text to the top.
   */
  it("supports multiline input", async () => {
    await render(<TextField {...baseProps} label="Special requests" multiline />);
    const input = screen.getByLabelText("Special requests");
    expect(input).toHaveProp("multiline", true);
    expect(input).toHaveProp("textAlignVertical", "top");
    expect(input).toHaveStyle({ height: "auto" });
  });

  /**
   * @test
   * Shows the error message when one is given.
   */
  it("renders the error", async () => {
    await render(<TextField {...baseProps} error="Required" />);
    expect(screen.getByText("Required")).toBeOnTheScreen();
  });

  /**
   * @test
   * Focus and blur handlers from the parent still fire alongside the internal ones.
   */
  it("forwards onFocus and onBlur", async () => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    await render(<TextField {...baseProps} onFocus={onFocus} onBlur={onBlur} />);
    await fireEvent(screen.getByLabelText("Full name"), "focus");
    await fireEvent(screen.getByLabelText("Full name"), "blur");
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * The ref exposes the underlying TextInput so parents can move focus.
   */
  it("exposes the TextInput through ref", async () => {
    const ref = createRef<TextInputInstance>();
    await render(<TextField {...baseProps} ref={ref} />);
    expect(typeof ref.current?.focus).toBe("function");
  });

  /**
   * @test
   * A non-editable field disables the input.
   */
  it("disables the input when not editable", async () => {
    await render(<TextField {...baseProps} editable={false} />);
    expect(screen.getByLabelText("Full name")).toBeDisabled();
  });
});
