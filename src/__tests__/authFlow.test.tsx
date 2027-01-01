import { act, fireEvent, waitFor } from "@testing-library/react-native";
import { renderRouter, screen, testRouter } from "expo-router/testing-library";
import * as SecureStore from "expo-secure-store";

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

const tourCard = {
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
const tourDates = { departureDate: "2027-02-10", returnDate: "2027-02-13" };
const asha = { fullName: "Asha Rao", email: "asha@example.com", phoneNumber: "+91-9876543210" };
/** In the list. The other bookings endpoints answer with `paidBooking`. */
const listedBooking = {
  id: 501,
  reference: "TN-2027-0501",
  status: "confirmed",
  tour: { id: 12, title: "Goa Beach Hopper", ...tourDates },
  agencyName: "Coastline Co.",
  seats: 1,
  adults: 1,
  children: 0,
  totalAmount: 15900,
  paymentStatus: "paid",
};
const paidBooking = {
  ...listedBooking,
  subtotal: 15900,
  taxesAndFees: 0,
  leadTraveler: asha,
  travelers: [{ ...asha, position: 1, ageGroup: "adult", isLead: true }],
  specialRequests: null,
  payment: { method: "upi" },
};

/** Answers each auth endpoint, by the last part of its path. */
const api: Record<string, () => { status: number; data: unknown; detail?: unknown }> = {};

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
    useTripsStore.getState().reset();
    api["send-otp"] = () => ({ status: 200, data: null });
    api.tours = () => ({ status: 200, data: [] });
    api.logout = () => ({ status: 200, data: null });
    jest.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      const { status, data, detail } = api[String(url).split("?")[0].split("/").pop() ?? ""]();
      return {
        ok: status < 300,
        status,
        json: async () => ({ data: await data, detail }),
      } as Response;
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

  it("logs out from the profile with one press", async () => {
    api.me = () => ({ status: 200, data: null });
    await SecureStore.setItemAsync(TOKEN_KEY, "r0");
    api.refresh = () => ({ status: 200, data: session });
    await openApp("/profile");
    await fireEvent.press(await screen.findByRole("button", { name: "Log out" }));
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
    api["12"] = () => ({
      status: 200,
      data: { ...tourCard, ...tourDates, maxSeats: 14, seatsLeft: 14 },
    });
    await openApp("/book/12");
    await waitFor(() => expect(useProfileStore.getState().profile).not.toBeNull());
    await act(() => useBookingStore.getState().updateLead({ name: "Ravi" }));
    await testRouter.push("/book/12/travelers");

    expect(await screen.findByDisplayValue("asha@example.com")).toBeOnTheScreen();
    expect(screen.getByDisplayValue("9876543210")).toBeOnTheScreen();
    expect(screen.getByDisplayValue("Ravi")).toBeOnTheScreen();
  });

  it("opens a tour from Explore, books it, and keeps the trip once the tour is gone", async () => {
    let detailRequests = 0;
    api.tours = () => ({ status: 200, data: [tourCard] });
    api["12"] = () => {
      detailRequests += 1;
      return { status: 200, data: { ...tourCard, ...tourDates, maxSeats: 14, seatsLeft: 14 } };
    };
    await SecureStore.setItemAsync(TOKEN_KEY, "r0");
    api.refresh = () => ({ status: 200, data: session });
    useToursStore.getState().reset();
    await openApp("/explore");

    await fireEvent.press(await screen.findByTestId("TourCard-12"));
    await fireEvent.press(await screen.findByRole("button", { name: "Select seats" }));
    await waitFor(() => expect(screen).toHavePathname("/book/12"));
    await act(() => {
      const { setSeats, updateLead, updateGuest } = useBookingStore.getState();
      setSeats(2);
      updateLead({ name: "Asha Rao", email: "asha@example.com", phone: "9876543210" });
      updateGuest(0, { name: "Ravi Rao", gender: "male" });
    });
    await fireEvent.press(screen.getByRole("button", { name: "Continue" }));

    // Someone else took a seat: back to the picker, which says how many are left.
    api.bookings = () => ({
      status: 409,
      data: null,
      detail: { message: "x", error_code: "NOT_ENOUGH_SEATS", details: { seatsLeft: 1 } },
    });
    await fireEvent.press(await screen.findByRole("button", { name: "Continue to pay" }));
    expect(await screen.findByText(/Only 1 seat left/)).toBeOnTheScreen();
    expect(screen).toHavePathname("/book/12");

    await fireEvent.press(screen.getByRole("button", { name: "Fewer seats" }));
    await fireEvent.press(screen.getByRole("button", { name: "Continue" }));
    const booking = { ...paidBooking, status: "pending", paymentStatus: "unpaid", payment: null };
    api.bookings = () => ({ status: 201, data: booking });
    await fireEvent.press(await screen.findByRole("button", { name: "Continue to pay" }));
    await waitFor(() => expect(screen).toHavePathname("/book/12/payment"));
    // The server's price, not the one from the tour page.
    api.pay = () => ({
      status: 409,
      data: null,
      detail: { message: "x", error_code: "BOOKING_EXPIRED" },
    });
    await fireEvent.press(await screen.findByRole("button", { name: "Pay ₹15,900" }));
    expect(await screen.findByText(/Your seats were released/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Back to tour" }));
    await waitFor(() => expect(screen).toHavePathname("/tours/12"));

    // Booking again keeps what was entered and gets a new hold.
    await fireEvent.press(await screen.findByRole("button", { name: "Select seats" }));
    await fireEvent.press(await screen.findByRole("button", { name: "Continue" }));
    await fireEvent.press(await screen.findByRole("button", { name: "Continue to pay" }));
    api.pay = () => ({ status: 200, data: paidBooking });
    await fireEvent.press(await screen.findByRole("button", { name: "Pay ₹15,900" }));
    await waitFor(() => expect(screen).toHavePathname("/book/12/confirmed"));
    expect(detailRequests).toBe(1);

    useToursStore.getState().reset();
    api["12"] = () => ({ status: 404, data: null });
    // Opens with what paying returned, then shows what the server has now.
    api.bookings = () => ({ status: 200, data: [listedBooking] });
    let answer = () => {};
    const answered = new Promise<void>((resolve) => (answer = resolve));
    api["501"] = () => ({
      status: 200,
      data: answered.then(() => ({ ...paidBooking, specialRequests: "Window seat" })),
    });
    await fireEvent.press(screen.getByRole("button", { name: "View trip" }));
    await waitFor(() => expect(screen).toHavePathname("/trips/501"));
    expect(await screen.findByText("Asha Rao")).toBeOnTheScreen();
    expect(screen.queryByText("Window seat")).not.toBeOnTheScreen();
    await act(async () => answer());
    expect(await screen.findByText("Window seat")).toBeOnTheScreen();
  });

  it("lists the account's trips and opens one", async () => {
    await SecureStore.setItemAsync(TOKEN_KEY, "r0");
    localStorage.setItem("travelninja.trips", "{}");
    api.refresh = () => ({ status: 200, data: session });
    api.bookings = () => ({ status: 200, data: [listedBooking] });
    api["501"] = () => ({ status: 200, data: paidBooking });
    await openApp("/trips");
    await fireEvent.press(await screen.findByTestId("TripCard-TN-2027-0501"));
    await waitFor(() => expect(screen).toHavePathname("/trips/501"));
    // Only the details have the travelers.
    expect(await screen.findByText("Asha Rao")).toBeOnTheScreen();
    expect(localStorage.getItem("travelninja.trips")).toBeNull();
  });

  it("opens a trip from a link, and says when there is no such trip", async () => {
    await SecureStore.setItemAsync(TOKEN_KEY, "r0");
    api.refresh = () => ({ status: 200, data: session });
    api["501"] = () => ({ status: 200, data: paidBooking });
    api["502"] = () => ({ status: 404, data: null });
    await openApp("/trips/501");
    expect(await screen.findByText("Asha Rao")).toBeOnTheScreen();
    await testRouter.push("/trips/502");
    expect(await screen.findByText("Trip not found")).toBeOnTheScreen();
  });

  it("says so when a tour can no longer be booked", async () => {
    api["404404"] = () => ({ status: 404, data: null });
    await SecureStore.setItemAsync(TOKEN_KEY, "r0");
    api.refresh = () => ({ status: 200, data: session });
    await openApp("/tours/404404");
    expect(await screen.findByText(/This tour may have been removed/)).toBeOnTheScreen();
  });
});
