import { act, renderHook } from "@testing-library/react-native";

import { fetchTourSuggestions } from "./toursApi";
import { DEBOUNCE_MS, useTourSuggestions } from "./useTourSuggestions";

jest.mock("./toursApi");
const fetchMock = jest.mocked(fetchTourSuggestions);
const answerFor = (name: string) => ({ destinations: [{ name, tourCount: 1 }], tours: [] });
const wait = (ms: number) => act(() => jest.advanceTimersByTimeAsync(ms));
const requested = () => fetchMock.mock.calls.map(([text]) => text);

describe("useTourSuggestions", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    fetchMock.mockReset();
    fetchMock.mockImplementation(async (text) => answerFor(text));
  });
  afterEach(() => jest.useRealTimers());

  const setup = () =>
    renderHook(({ query }: { query: string }) => useTourSuggestions(query), {
      initialProps: { query: "" },
    });

  it("asks once, after typing pauses", async () => {
    const { result, rerender } = await setup();
    for (const query of ["g", "go", "goa"]) {
      await rerender({ query });
      await wait(DEBOUNCE_MS - 50);
    }
    expect(requested()).toEqual([]);
    expect(result.current.status).toBe("loading");

    await wait(50);
    expect(requested()).toEqual(["goa"]);
    expect(result.current).toEqual({ ...answerFor("goa"), status: "ready" });
  });

  it("cancels the request for older text and ignores its answer", async () => {
    let answerOld = (_: ReturnType<typeof answerFor>) => {};
    fetchMock.mockImplementationOnce(() => new Promise((resolve) => (answerOld = resolve)));
    const { result, rerender } = await setup();
    await rerender({ query: "goa" });
    await wait(DEBOUNCE_MS);
    await rerender({ query: "coorg" });
    expect(fetchMock.mock.calls[0][1]?.aborted).toBe(true);

    await wait(DEBOUNCE_MS);
    await act(async () => answerOld(answerFor("old")));
    expect(result.current).toEqual({ ...answerFor("coorg"), status: "ready" });
  });

  it("answers recently searched text at once, then asks again when it is old", async () => {
    const { result, rerender } = await setup();
    for (const query of ["goa", "goa b", " Goa "]) {
      await rerender({ query });
      await wait(DEBOUNCE_MS);
    }
    expect(requested()).toEqual(["goa", "goa b"]);
    expect(result.current).toEqual({ ...answerFor("goa"), status: "ready" });

    await rerender({ query: "" });
    await wait(61_000);
    await rerender({ query: "goa" });
    expect(result.current.status).toBe("ready");
    await wait(DEBOUNCE_MS);
    expect(requested()).toEqual(["goa", "goa b", "goa"]);
  });

  it("reports a failure and tries again when the text comes back", async () => {
    fetchMock.mockRejectedValueOnce(new Error("Offline"));
    const { result, rerender } = await setup();
    await rerender({ query: "goa" });
    await wait(DEBOUNCE_MS);
    expect(result.current.status).toBe("error");

    await rerender({ query: "" });
    await rerender({ query: "goa" });
    await wait(DEBOUNCE_MS);
    expect(result.current.status).toBe("ready");
  });
});
