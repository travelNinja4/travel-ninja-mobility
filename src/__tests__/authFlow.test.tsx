import { act, fireEvent, waitFor } from "@testing-library/react-native";
import { renderRouter, screen, testRouter } from "expo-router/testing-library";
import * as SecureStore from "expo-secure-store";

import { mockTours } from "@/constants/mockTours";
import { useBookingStore } from "@/store/booking";
import { useProfileStore } from "@/store/profile";
import { useSessionStore } from "@/store/session";
import { useToursStore } from "@/store/tours";
import { useTripsStore } from "@/store/trips";

const TOKEN_KEY = "travelninja.refreshToken";
const user = { user_id: 7, email: "asha@example.com", role: "customer", fullName: "Asha Rao" };
const session = { user, access_token: "a1", refresh_token: "r1" };
const newNumber = {
  isNewUser: true,
  user: null,
  signupToken: "s1",
  signupTokenExpiresIn: 900,
  phoneNumber: "+91-9876543210",
};

/** Answers each auth endpoint, by the last part of its path. */
const api: Record<string, () => { status: number; data: unknown }> = {};

const openApp = (initialUrl: string) => renderRouter("./src/app", { initialUrl });

const enterCode = async () => {
  await fireEvent.changeText(screen.getByLabelText("Mobile number, +91"), "9876543210");
  await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
  await fireEvent.changeText(await screen.findByLabelText("Verification code, 6 digits"), "000000");
};

describe("login flow", () => {
  beforeEach(async () => {
    localStorage.clear();
    // Not a fresh install, so a saved token is trusted.
    localStorage.setItem("travelninja.installed", "1");
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    useSessionStore.setState({ status: "loading", user: null, signup: null });
    useProfileStore.getState().reset();
    api["send-otp"] = () => ({ status: 200, data: null });
    api.tours = () => ({ status: 200, data: [] });
    api.logout = () => ({ status: 200, data: null });
    jest.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      const { status, data } = api[String(url).split("?")[0].split("/").pop() ?? ""]();
      return { ok: status < 300, status, json: async () => ({ data }) } as Response;
    });
  });

  afterEach(() => jest.restoreAllMocks());

  it("logs an existing customer in without the sign-up form", async () => {
    api["verify-otp"] = () => ({ status: 200, data: { isNewUser: false, ...session } });
    await openApp("/login");
    await enterCode();
    await waitFor(() => expect(screen).toHavePathname("/explore"));
    await expect(SecureStore.getItemAsync(TOKEN_KEY)).resolves.toBe("r1");
  });

  it("takes a new number through sign-up and into the app", async () => {
    api["verify-otp"] = () => ({ status: 200, data: newNumber });
    api.register = () => ({ status: 201, data: session });
    await openApp("/login");
    await enterCode();
    await waitFor(() => expect(screen).toHavePathname("/signup"));
    await expect(SecureStore.getItemAsync(TOKEN_KEY)).resolves.toBeNull();

    await fireEvent.changeText(screen.getByLabelText("Full name"), "Asha Rao");
    await fireEvent.changeText(screen.getByLabelText("Email"), "asha@example.com");
    await fireEvent.press(screen.getByRole("radio", { name: "Female" }));
    await fireEvent.changeText(screen.getByLabelText("City"), "Mangaluru");
    await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(screen).toHavePathname("/explore"));
    await expect(SecureStore.getItemAsync(TOKEN_KEY)).resolves.toBe("r1");
  });

  it("returns to login from the sign-up form", async () => {
    api["verify-otp"] = () => ({ status: 200, data: newNumber });
    await openApp("/login");
    await enterCode();
    await waitFor(() => expect(screen).toHavePathname("/signup"));
    await fireEvent.press(screen.getByRole("button", { name: "Use a different number" }));
    await waitFor(() => expect(screen).toHavePathname("/login"));
  });

  it("skips login when a session is saved, even offline", async () => {
    await SecureStore.setItemAsync(TOKEN_KEY, "r0");
    api.refresh = () => {
      throw new TypeError("Network request failed");
    };
    await openApp("/login");
    await waitFor(() => expect(screen).toHaveSegments(["(tabs)", "explore"]));
    await expect(SecureStore.getItemAsync(TOKEN_KEY)).resolves.toBe("r0");
  });

  it("shows login when the saved session has ended", async () => {
    await SecureStore.setItemAsync(TOKEN_KEY, "r0");
    api.refresh = () => ({ status: 401, data: null });
    await openApp("/explore");
    await waitFor(() => expect(screen).toHavePathname("/login"));
    await expect(SecureStore.getItemAsync(TOKEN_KEY)).resolves.toBeNull();
  });

  it("keeps signed-out users off app screens, and logs out to login", async () => {
    await openApp("/trips");
    await waitFor(() => expect(screen).toHavePathname("/login"));

    await act(() => useSessionStore.getState().signIn(session as never));
    await waitFor(() => expect(screen).toHaveSegments(["(tabs)", "explore"]));
    await act(() => useSessionStore.getState().signOut());
    await waitFor(() => expect(screen).toHavePathname("/login"));
    await expect(SecureStore.getItemAsync(TOKEN_KEY)).resolves.toBeNull();
  });

  it("fills the lead traveler from the profile without replacing what was typed", async () => {
    api.me = () => ({
      status: 200,
      data: {
        id: 7,
        fullName: "Asha Rao",
        email: "asha@example.com",
        phoneNumber: "+91-9876543210",
        city: "Mangaluru",
        gender: "female",
        createdAt: null,
      },
    });
    await SecureStore.setItemAsync(TOKEN_KEY, "r0");
    api.refresh = () => ({ status: 200, data: session });
    const { id } = mockTours[0];
    await openApp(`/book/${id}`);
    await waitFor(() => expect(useProfileStore.getState().profile).not.toBeNull());
    await act(() => useBookingStore.getState().updateLead({ name: "Ravi" }));
    await testRouter.push(`/book/${id}/travelers`);

    expect(await screen.findByDisplayValue("asha@example.com")).toBeOnTheScreen();
    expect(screen.getByDisplayValue("9876543210")).toBeOnTheScreen();
    expect(screen.getByDisplayValue("Ravi")).toBeOnTheScreen();
  });

  it("opens a tour from Explore, books it, and keeps the trip once the tour is gone", async () => {
    const card = {
      id: 12,
      title: "Goa Beach Hopper",
      agencyName: "Coastline Co.",
      pricePerPerson: 15800,
      rating: 4.6,
      destination: "North Goa, Goa",
      durationDays: 4,
      category: "Beach",
      coverImageUrl: null,
    };
    let detailRequests = 0;
    api.tours = () => ({ status: 200, data: [card] });
    api["12"] = () => {
      detailRequests += 1;
      const dates = { departureDate: "2027-02-10", returnDate: "2027-02-13" };
      return { status: 200, data: { ...card, ...dates, maxSeats: 14, seatsLeft: 14 } };
    };
    await SecureStore.setItemAsync(TOKEN_KEY, "r0");
    api.refresh = () => ({ status: 200, data: session });
    useToursStore.getState().reset();
    await openApp("/explore");

    await fireEvent.press(await screen.findByTestId("TourCard-12"));
    await fireEvent.press(await screen.findByRole("button", { name: "Select seats" }));
    await waitFor(() => expect(screen).toHavePathname("/book/12"));
    await act(() => useBookingStore.getState().updateLead({ name: "Asha Rao" }));
    await testRouter.push("/book/12/payment");
    await fireEvent.press(await screen.findByRole("button", { name: /^Pay/ }));
    await waitFor(() => expect(screen).toHavePathname("/book/12/confirmed"), { timeout: 3000 });
    expect(detailRequests).toBe(1);

    useToursStore.getState().reset();
    api["12"] = () => ({ status: 404, data: null });
    const [{ reference }] = useTripsStore.getState().bookings;
    await testRouter.push(`/trips/${reference}`);
    expect(await screen.findByRole("header", { name: "Goa Beach Hopper" })).toBeOnTheScreen();
  });

  it("says so when a tour can no longer be booked", async () => {
    api["404404"] = () => ({ status: 404, data: null });
    await SecureStore.setItemAsync(TOKEN_KEY, "r0");
    api.refresh = () => ({ status: 200, data: session });
    await openApp("/tours/404404");
    expect(await screen.findByText(/This tour may have been removed/)).toBeOnTheScreen();
  });
});
