import { render, screen } from "@testing-library/react-native";
import { Platform } from "react-native";

import HeartIcon from "./HeartIcon";

describe("HeartIcon", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  /**
   * @test
   * iOS uses the native SF Symbol for both states.
   */
  it("uses the SF Symbol on iOS", async () => {
    jest.replaceProperty(Platform, "OS", "ios");
    await render(<HeartIcon filled size={18} color="red" />);
    expect(screen.getByTestId("HeartIconTest")).toBeOnTheScreen();
    expect(screen.queryByTestId("HeartIconTest-filled")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * Android and web draw the filled heart in the given colour, since the
   * Material Symbols font only has outlines.
   */
  it.each(["android", "web"] as const)("draws a filled heart on %s", async (os) => {
    jest.replaceProperty(Platform, "OS", os);
    await render(<HeartIcon filled size={18} color="red" />);
    expect(screen.getByTestId("HeartIconTest-filled")).toBeOnTheScreen();
  });

  /**
   * @test
   * The unsaved state stays the outlined glyph everywhere.
   */
  it("shows the outline when not filled", async () => {
    jest.replaceProperty(Platform, "OS", "android");
    await render(<HeartIcon filled={false} size={18} color="black" />);
    expect(screen.getByTestId("HeartIconTest")).toBeOnTheScreen();
    expect(screen.queryByTestId("HeartIconTest-filled")).not.toBeOnTheScreen();
  });
});
