import { render, screen } from "@testing-library/react-native";

import Divider from "./Divider";

describe("Divider", () => {
  /**
   * @test
   * Renders a plain rule without a label.
   */
  it("renders without a label", async () => {
    await render(<Divider />);
    expect(screen.getByTestId("DividerTest")).toBeOnTheScreen();
  });

  /**
   * @test
   * Renders the label between the two rules.
   */
  it("renders the label", async () => {
    await render(<Divider label="or" />);
    expect(screen.getByText("or")).toBeOnTheScreen();
  });
});
