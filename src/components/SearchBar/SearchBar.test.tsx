import { fireEvent, render, screen } from "@testing-library/react-native";

import SearchBar from "./SearchBar";

describe("SearchBar", () => {
  const baseProps = {
    value: "",
    onChangeText: jest.fn(),
    onSubmit: jest.fn(),
    onClear: jest.fn(),
  };

  beforeEach(() => jest.clearAllMocks());

  /**
   * @test
   * Typing reports text; the keyboard's search key submits.
   */
  it("reports typing and submits", async () => {
    await render(<SearchBar {...baseProps} />);
    const input = screen.getByLabelText("Search tours");

    await fireEvent.changeText(input, "goa");
    expect(baseProps.onChangeText).toHaveBeenCalledWith("goa");

    await fireEvent(input, "submitEditing");
    expect(baseProps.onSubmit).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * The clear button only appears once there's text.
   */
  it("shows a clear button when there is text", async () => {
    await render(<SearchBar {...baseProps} />);
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeOnTheScreen();

    await screen.rerender(<SearchBar {...baseProps} value="goa" />);
    await fireEvent.press(screen.getByRole("button", { name: "Clear search" }));
    expect(baseProps.onClear).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * The Search button is opt-in (wide windows) and submits.
   */
  it("renders the Search button only when asked", async () => {
    await render(<SearchBar {...baseProps} value="goa" />);
    expect(screen.queryByRole("button", { name: "Search" })).not.toBeOnTheScreen();

    await screen.rerender(<SearchBar {...baseProps} value="goa" showSubmitButton />);
    await fireEvent.press(screen.getByRole("button", { name: "Search" }));
    expect(baseProps.onSubmit).toHaveBeenCalledTimes(1);
  });
});
