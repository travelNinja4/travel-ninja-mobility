import { fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import Profile from "./Profile";

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

describe("Profile", () => {
  /** Base props for Profile **/
  const baseProps = {
    user: {
      user_id: 7,
      email: "asha@example.com",
      role: "customer",
      fullName: "Asha Rao",
    } as const,
    profile: {
      id: 7,
      fullName: "Asha Rao",
      email: "asha@example.com",
      phoneNumber: "+91-9876543210",
      city: "Mangaluru",
      gender: "female",
      createdAt: "2026-12-25T17:44:49.180Z",
    } as const,
    loading: false,
    error: null,
    onReload: jest.fn(),
    onLogOut: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Shows every detail the API returns.
   */
  it("renders the full profile", async () => {
    await render(<Profile {...baseProps} />);
    for (const text of [
      "Asha Rao",
      "Member since 25 Dec 2026",
      "asha@example.com",
      "+91 9876543210",
      "Female",
      "Mangaluru",
    ]) {
      expect(screen.getByText(text)).toBeOnTheScreen();
    }
  });

  /**
   * @test
   * Optional details that were never given say so.
   */
  it("marks missing details", async () => {
    await render(<Profile {...baseProps} profile={{ ...baseProps.profile, city: null }} />);
    expect(screen.getByText("Not added")).toBeOnTheScreen();
  });

  /**
   * @test
   * The login's name and email fill the screen while the profile loads.
   */
  it("shows the login details while loading", async () => {
    await render(<Profile {...baseProps} profile={null} loading />);
    expect(screen.getByText("Asha Rao")).toBeOnTheScreen();
    expect(screen.getByTestId("ProfileLoading")).toBeOnTheScreen();
  });

  /**
   * @test
   * A failed load can be retried, and logging out stays possible.
   */
  it("offers a retry after an error", async () => {
    await render(<Profile {...baseProps} profile={null} error="Couldn't reach the server." />);
    expect(screen.getByText("Couldn't reach the server.")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Try again" }));
    expect(baseProps.onReload).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole("button", { name: "Log out" }));
    expect(baseProps.onLogOut).toHaveBeenCalledTimes(1);
  });
});
