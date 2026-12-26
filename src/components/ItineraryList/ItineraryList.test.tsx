import { render, screen } from "@testing-library/react-native";

import ItineraryList from "./ItineraryList";

describe("ItineraryList", () => {
  /**
   * @test
   * Numbers the days in order and shows each day's title, location and description.
   */
  it("renders each day", async () => {
    await render(
      <ItineraryList
        days={[
          { title: "Arrival", location: "Panaji", description: "Check in." },
          { title: "Beaches", location: "Anjuna", description: "Beach hopping." },
        ]}
      />,
    );

    expect(screen.getByTestId("ItineraryListTest")).toBeOnTheScreen();
    expect(screen.getByText("Day 1")).toBeOnTheScreen();
    expect(screen.getByText("Day 2")).toBeOnTheScreen();
    expect(screen.getByText("Arrival")).toBeOnTheScreen();
    expect(screen.getByText("Anjuna")).toBeOnTheScreen();
    expect(screen.getByText("Beach hopping.")).toBeOnTheScreen();
  });
});
