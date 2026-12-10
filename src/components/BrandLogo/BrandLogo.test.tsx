import { render, screen } from "@testing-library/react-native";

import BrandLogo from "./BrandLogo";

describe("BrandLogo", () => {
  /**
   * @test
   * Renders the wordmark on its own.
   */
  it("renders the wordmark", async () => {
    await render(<BrandLogo />);
    expect(screen.getByTestId("BrandLogoTest")).toBeOnTheScreen();
    expect(screen.getByText("TravelNinja")).toBeOnTheScreen();
  });

  /**
   * @test
   * Renders the subtitle under the wordmark when given.
   */
  it("renders the subtitle", async () => {
    await render(<BrandLogo subtitle="Hi, Sneha" />);
    expect(screen.getByText("Hi, Sneha")).toBeOnTheScreen();
  });
});
