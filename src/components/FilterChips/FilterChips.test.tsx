import { fireEvent, render, screen } from "@testing-library/react-native";

import FilterChips from "./FilterChips";

const options = [
  { value: "upcoming", label: "Upcoming", count: 2 },
  { value: "past", label: "Past" },
] as const;

describe("FilterChips", () => {
  const onChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Every option is a tab; only the current one is selected. Counts are part of the name.
   */
  it("marks the selected chip", async () => {
    await render(
      <FilterChips label="Trip status" options={options} value="upcoming" onChange={onChange} />,
    );
    expect(screen.getByRole("tab", { name: "Upcoming, 2" })).toBeSelected();
    expect(screen.getByRole("tab", { name: "Past" })).not.toBeSelected();
    expect(screen.getByText("2")).toBeOnTheScreen();
  });

  /**
   * @test
   * Pressing a chip reports its value.
   */
  it("reports the chosen filter", async () => {
    await render(
      <FilterChips label="Trip status" options={options} value="upcoming" onChange={onChange} />,
    );
    await fireEvent.press(screen.getByRole("tab", { name: "Past" }));
    expect(onChange).toHaveBeenCalledWith("past");
  });
});
