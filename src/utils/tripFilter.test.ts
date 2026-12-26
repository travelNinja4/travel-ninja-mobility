import { mockBookings } from "@/constants/mockBookings";
import type { Booking } from "@/store/trips";

import { groupTrips, localIsoDate, tripFilterOf } from "./tripFilter";

const base: Booking = mockBookings[0];
const TODAY = "2026-12-10";

describe("tripFilter", () => {
  it.each([
    ["confirmed, later", { status: "confirmed", returnDate: "2027-01-25" }, "upcoming"],
    ["pending, later", { status: "pending", returnDate: "2027-01-25" }, "upcoming"],
    ["under way today", { status: "confirmed", returnDate: TODAY }, "upcoming"],
    ["confirmed, ended", { status: "confirmed", returnDate: "2026-12-09" }, "past"],
    ["completed", { status: "completed", returnDate: "2027-01-25" }, "past"],
    ["cancelled", { status: "cancelled", returnDate: "2026-01-01" }, "cancelled"],
  ] as const)("files a %s booking under %p", (_, patch, expected) => {
    expect(tripFilterOf({ ...base, ...patch }, TODAY)).toBe(expected);
  });

  it("groups and orders trips", () => {
    const groups = groupTrips(
      mockBookings.map((booking) => ({ booking })),
      TODAY,
    );
    const refs = (filter: keyof typeof groups) => groups[filter].map((t) => t.booking.reference);
    // Upcoming soonest first; past most recent first.
    expect(refs("upcoming")).toEqual(["TN-2027-1041", "TN-2027-1042"]);
    expect(refs("past")).toEqual(["TN-2026-1036", "TN-2026-1018"]);
    expect(refs("cancelled")).toEqual(["TN-2027-1039"]);
  });

  it("formats the local date", () => {
    expect(localIsoDate(new Date(2027, 0, 5))).toBe("2027-01-05");
  });
});
