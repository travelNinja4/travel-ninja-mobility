import { getGridMetrics } from "./gridMetrics";

describe("getGridMetrics", () => {
  /**
   * @test
   * One column on phones, more as the window widens, capped at three.
   */
  it("adds columns as the window widens", () => {
    expect(getGridMetrics(390).columns).toBe(1);
    expect(getGridMetrics(820).columns).toBe(2);
    expect(getGridMetrics(1440).columns).toBe(3);
    expect(getGridMetrics(2560).columns).toBe(3);
  });

  it("honours a lower column cap", () => {
    expect(getGridMetrics(1440, { maxColumns: 2 }).columns).toBe(2);
  });

  it("fills the row exactly", () => {
    const { columns, cardWidth, gap, paddingHorizontal } = getGridMetrics(820);
    expect(columns * cardWidth + (columns - 1) * gap + paddingHorizontal * 2).toBeCloseTo(820);
  });
});
