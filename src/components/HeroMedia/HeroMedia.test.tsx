import { render, screen } from "@testing-library/react-native";

import HeroMedia from "./HeroMedia";

describe("HeroMedia", () => {
  /** Base props for HeroMedia **/
  const baseProps = {
    source: { uri: "https://example.com/hero.jpg" },
    title: "Tours from trusted agencies, in one place",
    height: 360,
  };

  /**
   * @test
   * Renders the headline as a header.
   */
  it("renders the title as a header", async () => {
    await render(<HeroMedia {...baseProps} />);
    expect(screen.getByTestId("HeroMediaTest")).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: baseProps.title })).toBeOnTheScreen();
  });

  /**
   * @test
   * The eyebrow is optional and only rendered when given.
   */
  it("renders the eyebrow only when provided", async () => {
    await render(<HeroMedia {...baseProps} />);
    expect(screen.queryByText("TravelNinja")).not.toBeOnTheScreen();

    await render(<HeroMedia {...baseProps} eyebrow="TravelNinja" />);
    expect(screen.getByText("TravelNinja")).toBeOnTheScreen();
  });
});
