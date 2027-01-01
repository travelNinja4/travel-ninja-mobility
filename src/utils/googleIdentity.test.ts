import { drawGoogleButton, listenForIdToken } from "./googleIdentity";

/** Just enough of a page to load a script into. */
const scripts: { onload?: () => void; onerror?: () => void; remove: () => void }[] = [];
const page = {
  createElement: () => ({ remove: jest.fn() }),
  head: { appendChild: (script: (typeof scripts)[number]) => scripts.push(script) },
};
const google = { initialize: jest.fn(), renderButton: jest.fn() };
const parent = { isConnected: true, replaceChildren: jest.fn() } as unknown as HTMLElement;

describe("googleIdentity", () => {
  beforeAll(() => {
    Object.assign(globalThis, { document: page, google: { accounts: { id: google } } });
  });
  afterAll(() => {
    Object.assign(globalThis, { document: undefined, google: undefined });
  });

  it("tries again after the script fails, then loads it only once", async () => {
    const failed = drawGoogleButton(parent, 300);
    scripts[0].onerror?.();
    await expect(failed).rejects.toThrow("Couldn't load Google sign-in");

    const drawn = drawGoogleButton(parent, 350.6);
    scripts[1].onload?.();
    await drawn;
    await drawGoogleButton(parent, 900);
    expect(scripts).toHaveLength(2);
    expect(google.initialize).toHaveBeenCalledTimes(1);
    expect(google.renderButton.mock.calls.map(([, options]) => options.width)).toEqual([350, 400]);
  });

  it("hands ID tokens to the current listener only", () => {
    const { callback } = google.initialize.mock.calls[0][0];
    const first = jest.fn();
    const second = jest.fn();
    const stopFirst = listenForIdToken(first);
    const stopSecond = listenForIdToken(second);
    stopFirst();
    callback({ credential: "t1" });
    stopSecond();
    callback({ credential: "t2" });
    expect(first).not.toHaveBeenCalled();
    expect(second.mock.calls).toEqual([["t1"]]);
  });
});
