import { fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ApiError } from "@/utils/apiClient";

import SignUp from "./SignUp";

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const render = (ui: ReactElement) =>
  rtlRender(<SafeAreaProvider initialMetrics={metrics}>{ui}</SafeAreaProvider>);

describe("SignUp", () => {
  /** Base props for SignUp **/
  const baseProps = {
    phoneNumber: "+91-9876543210",
    onSubmit: jest.fn(() => Promise.resolve()),
    onRestart: jest.fn(),
  };

  const fillIn = async () => {
    await fireEvent.changeText(screen.getByLabelText("Full name"), " Asha Rao ");
    await fireEvent.changeText(screen.getByLabelText("Email"), "asha@example.com ");
    await fireEvent.press(screen.getByRole("radio", { name: "Female" }));
    await fireEvent.changeText(screen.getByLabelText("City"), "Mangaluru");
  };
  const submit = () => fireEvent.press(screen.getByRole("button", { name: "Continue" }));

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * The verified number is shown but can't be edited.
   */
  it("locks the mobile number", async () => {
    await render(<SignUp {...baseProps} />);
    const phone = screen.getByLabelText("Mobile number");
    expect(phone).toHaveDisplayValue("+91 9876543210");
    expect(phone).toHaveProp("editable", false);
  });

  /**
   * @test
   * Details from a Google account are filled in and can be changed.
   */
  it("starts with the details it is given", async () => {
    await render(
      <SignUp {...baseProps} initialDetails={{ fullName: "Asha Rao", email: "asha@gmail.com" }} />,
    );
    expect(screen.getByLabelText("Full name")).toHaveDisplayValue("Asha Rao");
    await fireEvent.changeText(screen.getByLabelText("Email"), "asha@example.com");
    expect(screen.getByLabelText("Email")).toHaveDisplayValue("asha@example.com");
  });

  /**
   * @test
   * Errors wait for the first Continue; nothing is sent while they remain.
   */
  it("asks for every missing detail", async () => {
    await render(<SignUp {...baseProps} />);
    expect(screen.queryByRole("alert")).not.toBeOnTheScreen();

    await submit();
    expect(screen.getByText("Enter your full name")).toBeOnTheScreen();
    expect(screen.getByText("Enter your email")).toBeOnTheScreen();
    expect(screen.getByText("Select your gender")).toBeOnTheScreen();
    expect(screen.getByText("Enter your city", { exact: true })).toBeOnTheScreen();
    expect(baseProps.onSubmit).not.toHaveBeenCalled();
  });

  /**
   * @test
   * Valid details are trimmed and submitted.
   */
  it("submits trimmed details", async () => {
    await render(<SignUp {...baseProps} />);
    await fillIn();
    await submit();
    expect(baseProps.onSubmit).toHaveBeenCalledWith({
      fullName: "Asha Rao",
      email: "asha@example.com",
      gender: "female",
      city: "Mangaluru",
    });
  });

  /**
   * @test
   * A taken email is shown on the form and clears once edited.
   */
  it("shows a taken email until it is edited", async () => {
    baseProps.onSubmit.mockRejectedValueOnce(new ApiError("Email taken", 409, "EMAIL_EXISTS"));
    await render(<SignUp {...baseProps} />);
    await fillIn();
    await submit();
    expect(screen.getByText("Email taken")).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText("Email"), "other@example.com");
    expect(screen.queryByText("Email taken")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * An expired verification can't be retried, only restarted.
   */
  it("sends the user back when the verification expired", async () => {
    baseProps.onSubmit.mockRejectedValueOnce(new ApiError("Expired", 401, "INVALID_SIGNUP_TOKEN"));
    await render(<SignUp {...baseProps} />);
    await fillIn();
    await submit();
    expect(screen.getByText("Expired")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Continue" })).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Back to login" }));
    expect(baseProps.onRestart).toHaveBeenCalledTimes(1);
  });
});
