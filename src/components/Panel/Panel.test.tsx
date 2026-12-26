import { render, screen } from "@testing-library/react-native";
import { Text } from "react-native";

import Panel from "./Panel";

describe("Panel", () => {
  /**
   * @test
   * Renders its children inside the panel.
   */
  it("renders children", async () => {
    await render(
      <Panel>
        <Text>Inside</Text>
      </Panel>,
    );
    expect(screen.getByTestId("PanelTest")).toBeOnTheScreen();
    expect(screen.getByText("Inside")).toBeOnTheScreen();
  });

  /**
   * @test
   * A title is rendered as an accessible header.
   */
  it("renders the title as a header", async () => {
    await render(
      <Panel title="Lead traveler">
        <Text>Form</Text>
      </Panel>,
    );
    expect(screen.getByRole("header", { name: "Lead traveler" })).toBeOnTheScreen();
  });

  /**
   * @test
   * Without a title no header is rendered.
   */
  it("omits the header without a title", async () => {
    await render(
      <Panel>
        <Text>Form</Text>
      </Panel>,
    );
    expect(screen.queryByRole("header")).not.toBeOnTheScreen();
  });
});
