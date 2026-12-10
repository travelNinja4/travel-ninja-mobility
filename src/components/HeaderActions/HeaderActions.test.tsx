import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";

import HeaderActions from "./HeaderActions";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

describe("HeaderActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Heart opens saved tours.
   */
  it("opens saved tours", async () => {
    await render(<HeaderActions />);
    await fireEvent.press(screen.getByRole("button", { name: "Saved tours" }));
    expect(router.push).toHaveBeenCalledWith("/favorites");
  });

  /**
   * @test
   * Bell opens notifications and announces unread state with a dot.
   */
  it("opens notifications and shows the unread dot", async () => {
    await render(<HeaderActions hasUnreadNotifications />);
    expect(screen.getByTestId("HeaderActionsNotifications-dot")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Notifications, unread" }));
    expect(router.push).toHaveBeenCalledWith("/notifications");
  });

  /**
   * @test
   * No dot when everything is read.
   */
  it("hides the dot when there is nothing unread", async () => {
    await render(<HeaderActions hasUnreadNotifications={false} />);
    expect(screen.getByRole("button", { name: "Notifications" })).toBeOnTheScreen();
    expect(screen.queryByTestId("HeaderActionsNotifications-dot")).not.toBeOnTheScreen();
  });
});
