import { fireEvent, render, screen } from "@testing-library/react-native";

import GoogleButton from "./GoogleButton";

// Jest resolves the native version; googleIdentity.test.ts covers what the web one relies on.
describe("GoogleButton", () => {
  /** Base props for GoogleButton **/
  const baseProps = { onIdToken: jest.fn(), onError: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Until native sign-in exists, pressing it points to the mobile number.
   */
  it("says it isn't available in the app yet", async () => {
    await render(<GoogleButton {...baseProps} />);
    await fireEvent.press(screen.getByRole("button", { name: "Continue with Google" }));
    expect(baseProps.onError).toHaveBeenCalledWith(expect.stringContaining("mobile number"));
    expect(baseProps.onIdToken).not.toHaveBeenCalled();
  });

  /**
   * @test
   * Can't be pressed while another login is running.
   */
  it("ignores presses while disabled", async () => {
    await render(<GoogleButton {...baseProps} disabled />);
    await fireEvent.press(screen.getByRole("button", { name: "Continue with Google" }));
    expect(baseProps.onError).not.toHaveBeenCalled();
  });
});
