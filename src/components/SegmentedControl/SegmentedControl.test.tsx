import { fireEvent, render, screen } from "@testing-library/react-native";

import SegmentedControl from "./SegmentedControl";

describe("SegmentedControl", () => {
  /** Base props for SegmentedControl **/
  const baseProps = {
    label: "Age group",
    options: [
      { value: "adult", label: "Adult" },
      { value: "child", label: "Child (5–12)" },
    ] as const,
    value: "adult" as "adult" | "child",
    onChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Renders every option and marks the selected one.
   */
  it("marks the selected option", async () => {
    await render(<SegmentedControl {...baseProps} />);
    expect(screen.getByText("Age group")).toBeOnTheScreen();
    expect(screen.getByRole("radio", { name: "Adult" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Child (5–12)" })).not.toBeChecked();
  });

  /**
   * @test
   * Tapping an option reports its value.
   */
  it("changes the selection", async () => {
    await render(<SegmentedControl {...baseProps} />);
    await fireEvent.press(screen.getByRole("radio", { name: "Child (5–12)" }));
    expect(baseProps.onChange).toHaveBeenCalledWith("child");
  });
});
