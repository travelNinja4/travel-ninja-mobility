import { Alert, type AlertButton } from "react-native";

import { confirmAction } from "./confirmAction";

describe("confirmAction", () => {
  const options = { title: "Cancel?", confirmLabel: "Cancel booking", destructive: true };

  afterEach(() => jest.restoreAllMocks());

  const pressButton = (index: number) =>
    jest.spyOn(Alert, "alert").mockImplementation((_title, _message, buttons) => {
      (buttons as AlertButton[])[index].onPress?.();
    });

  it("resolves true when the confirm button is pressed", async () => {
    const alert = pressButton(1);
    await expect(confirmAction(options)).resolves.toBe(true);
    const buttons = alert.mock.calls[0][2] as AlertButton[];
    expect(buttons.map((b) => [b.text, b.style])).toEqual([
      ["Cancel", "cancel"],
      ["Cancel booking", "destructive"],
    ]);
  });

  it("resolves false when cancelled", async () => {
    pressButton(0);
    await expect(confirmAction(options)).resolves.toBe(false);
  });
});
