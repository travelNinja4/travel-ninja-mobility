import { render, screen } from "@testing-library/react-native";

import { tokens } from "@/constants/tokens";

import StatusBadge from "./StatusBadge";

describe("StatusBadge", () => {
  /**
   * @test
   * Shows the label.
   */
  it("renders the label", async () => {
    await render(<StatusBadge label="Confirmed" tone="success" />);
    expect(screen.getByText("Confirmed")).toBeOnTheScreen();
  });

  /**
   * @test
   * The tone sets the colours.
   */
  it("applies the tone", async () => {
    await render(<StatusBadge label="Cancelled" tone="danger" />);
    expect(screen.getByTestId("StatusBadgeTest")).toHaveStyle({
      backgroundColor: tokens["color-danger-bg"],
    });
    expect(screen.getByText("Cancelled")).toHaveStyle({ color: tokens["color-danger"] });
  });
});
