import { act, fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import type { Guest, LeadTraveler } from "@/store/booking";

import TravelerDetails from "./TravelerDetails";

// Reads safe-area insets; give the provider fixed metrics so it renders synchronously.
const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

const validLead: LeadTraveler = {
  name: "Sneha Krishnan",
  email: "sneha.k@example.com",
  phone: "9811122334",
};
const validGuests: Guest[] = [{ name: "Arun Krishnan", ageGroup: "adult", gender: "male" }];

describe("TravelerDetails", () => {
  /** Base props for TravelerDetails **/
  const baseProps = {
    seats: 2,
    total: 25000,
    lead: validLead,
    guests: validGuests,
    specialRequests: "",
    onChangeLead: jest.fn(),
    onChangeGuest: jest.fn(),
    onChangeSpecialRequests: jest.fn(),
    onBack: jest.fn(),
    onContinue: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Renders the lead traveler, one panel per guest and the footer summary.
   */
  it("renders the form", async () => {
    await render(<TravelerDetails {...baseProps} />);
    expect(screen.getByRole("header", { name: "Lead traveler" })).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Guest 2" })).toBeOnTheScreen();
    expect(screen.getByText("2 seats")).toBeOnTheScreen();
    expect(screen.getByText("₹25,000")).toBeOnTheScreen();
  });

  /**
   * @test
   * Valid details continue straight to payment.
   */
  it("continues when valid", async () => {
    await render(<TravelerDetails {...baseProps} />);
    await fireEvent.press(screen.getByRole("button", { name: "Continue to pay" }));
    expect(baseProps.onContinue).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * Errors stay hidden until Continue is pressed, then block continuing.
   */
  it("shows errors only after a continue attempt", async () => {
    await render(
      <TravelerDetails
        {...baseProps}
        lead={{ name: "", email: "not-an-email", phone: "123" }}
        guests={[{ name: "", ageGroup: "adult" }]}
      />,
    );
    expect(screen.queryByText("Enter a valid email address")).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Continue to pay" }));
    expect(baseProps.onContinue).not.toHaveBeenCalled();
    expect(screen.getByText("Check the highlighted details to continue.")).toBeOnTheScreen();
    expect(screen.getByText("Enter the lead traveler's full name")).toBeOnTheScreen();
    expect(screen.getByText("Enter a valid email address")).toBeOnTheScreen();
    expect(screen.getByText("Enter a valid 10-digit mobile number")).toBeOnTheScreen();
    expect(screen.getByText("Enter guest 2's full name")).toBeOnTheScreen();
    expect(screen.getByText("Select guest 2's gender")).toBeOnTheScreen();
  });

  /**
   * @test
   * Edits are reported field by field.
   */
  it("reports edits", async () => {
    await render(<TravelerDetails {...baseProps} />);
    await fireEvent.changeText(screen.getByTestId("LeadName-input"), "Sneha K");
    expect(baseProps.onChangeLead).toHaveBeenCalledWith({ name: "Sneha K" });

    await fireEvent.press(screen.getByRole("radio", { name: "Female" }));
    expect(baseProps.onChangeGuest).toHaveBeenCalledWith(0, { gender: "female" });

    await fireEvent.press(screen.getByRole("radio", { name: "Child (5–12)" }));
    expect(baseProps.onChangeGuest).toHaveBeenCalledWith(0, { ageGroup: "child" });

    await fireEvent.changeText(screen.getByTestId("SpecialRequests-input"), "Vegetarian");
    expect(baseProps.onChangeSpecialRequests).toHaveBeenCalledWith("Vegetarian");
  });

  /**
   * @test
   * Children need no gender, so they aren't asked for one.
   */
  it("doesn't ask for a child's gender", async () => {
    await render(<TravelerDetails {...baseProps} guests={[{ name: "Diya", ageGroup: "child" }]} />);
    expect(screen.queryByTestId("GuestGender-2")).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Continue to pay" }));
    expect(baseProps.onContinue).toHaveBeenCalledTimes(1);
  });

  /**
   * @test
   * One request at a time, with the form locked, and its error shown.
   */
  it("locks while continuing and shows a failure", async () => {
    let fail = (_error: Error) => {};
    const onContinue = jest.fn(() => new Promise<void>((_, reject) => (fail = reject)));
    await render(<TravelerDetails {...baseProps} onContinue={onContinue} />);

    await fireEvent.press(screen.getByRole("button", { name: "Continue to pay" }));
    await fireEvent.press(screen.getByTestId("BookingFooterTest-button"));
    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("LeadName-input")).toBeDisabled();

    await act(async () => fail(new Error("This tour is no longer available.")));
    expect(screen.getByText("This tour is no longer available.")).toBeOnTheScreen();
    expect(screen.getByTestId("LeadName-input")).toBeEnabled();
  });

  /**
   * @test
   * A single-seat booking has no guest panels.
   */
  it("has no guests for one seat", async () => {
    await render(<TravelerDetails {...baseProps} seats={1} guests={[]} total={12500} />);
    expect(screen.queryByRole("header", { name: "Guest 2" })).not.toBeOnTheScreen();
    expect(screen.getByText("1 seat")).toBeOnTheScreen();
  });
});
