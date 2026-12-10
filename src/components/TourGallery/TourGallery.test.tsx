import { fireEvent, render, screen } from "@testing-library/react-native";

import TourGallery from "./TourGallery";

describe("TourGallery", () => {
  /** Base props for TourGallery **/
  const baseProps = {
    images: ["https://example.com/1.jpg", "https://example.com/2.jpg", "https://example.com/3.jpg"],
    title: "Coorg Weekend Escape",
    width: 390,
    height: 300,
    onBack: jest.fn(),
    onToggleSave: jest.fn(),
    onShare: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * @test
   * Shows the first photo's position in the counter.
   */
  it("renders the counter for several photos", async () => {
    await render(<TourGallery {...baseProps} />);
    expect(screen.getByTestId("TourGalleryTest")).toBeOnTheScreen();
    expect(screen.getByTestId("TourGalleryCounter")).toHaveTextContent("1/3");
  });

  /**
   * @test
   * A single photo needs no counter or dots.
   */
  it("hides the counter for a single photo", async () => {
    await render(<TourGallery {...baseProps} images={["https://example.com/1.jpg"]} />);
    expect(screen.queryByTestId("TourGalleryCounter")).not.toBeOnTheScreen();
  });

  /**
   * @test
   * Scrolling a page updates the counter.
   */
  it("updates the counter when swiped", async () => {
    await render(<TourGallery {...baseProps} />);
    await fireEvent.scroll(screen.getByTestId("TourGalleryList"), {
      nativeEvent: { contentOffset: { x: 390, y: 0 } },
    });
    expect(screen.getByTestId("TourGalleryCounter")).toHaveTextContent("2/3");
  });

  /**
   * @test
   * Overlay buttons call their handlers; the save button reflects its state.
   */
  it("wires the overlay buttons", async () => {
    await render(<TourGallery {...baseProps} isSaved />);
    await fireEvent.press(screen.getByRole("button", { name: "Back" }));
    await fireEvent.press(screen.getByRole("button", { name: "Share tour" }));
    await fireEvent.press(screen.getByRole("button", { name: "Remove from saved" }));

    expect(baseProps.onBack).toHaveBeenCalledTimes(1);
    expect(baseProps.onShare).toHaveBeenCalledTimes(1);
    expect(baseProps.onToggleSave).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Remove from saved" })).toBeSelected();
  });
});
