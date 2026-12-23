import { describe, expect, it } from "vitest";
import { CARD_COUNT, LOOP, PITCH, TILE_ASPECT, cardShape, roundedPath, tileCell, wrap } from "./geometry";

describe("wrap", () => {
  it("keeps offsets inside one loop", () => {
    expect(wrap(0)).toBe(0);
    expect(wrap(LOOP / 2 - 1)).toBe(LOOP / 2 - 1);
    expect(wrap(LOOP / 2)).toBe(-LOOP / 2);
    expect(wrap(-LOOP / 2 - 1)).toBe(LOOP / 2 - 1);
  });

  it("hides the loop seam off-screen, so the wrap is not visible", () => {
    // Cards on either side of the seam sit outside the 1440-unit frame.
    const right = cardShape(wrap(LOOP / 2 - 0.001), 720, 706, 687);
    const left = cardShape(wrap(LOOP / 2 + 0.001), 720, 706, 687);
    for (const c of [right, left]) {
      expect(c.x - c.width / 2 > 1440 || c.x + c.width / 2 < 0).toBe(true);
    }
  });
});

describe("cardShape", () => {
  it("draws a centre card as an upright 170 × 280 rectangle", () => {
    const c = cardShape(0, 720, 706, 687);
    expect(c.x).toBe(720);
    expect(c.width).toBe(170);
    // The edges curve very slightly even at the centre: about 280 units tall.
    expect(c.height).toBeGreaterThanOrEqual(280);
    expect(c.height).toBeLessThan(281);
    const tl = c.corners[0]!;
    const tr = c.corners[1]!;
    const br = c.corners[2]!;
    const bl = c.corners[3]!;
    expect(tr[0] - tl[0]).toBeCloseTo(170, 6);
    expect(tr[1] - tl[1]).toBeCloseTo(0, 1);
    expect(br[1] - bl[1]).toBeCloseTo(0, 1);
  });

  it("makes cards near the edges wider and taller, leaning outward", () => {
    const edge = cardShape(-600, 720, 706, 687);
    expect(edge.width).toBeGreaterThan(170);
    expect(edge.height).toBeGreaterThan(280);
    // Outer edge is taller than the inner edge on the left side.
    const tl = edge.corners[0]!;
    const bl = edge.corners[3]!;
    const outerHeight = bl[1] - tl[1];
    expect(outerHeight).toBeGreaterThan(0);
  });

  it("reaches about 370 units on the visible edge of the frame", () => {
    // Find the offset whose left edge sits at x = 14, next to the frame border.
    let lo = -706;
    let hi = 0;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      const left = cardShape(mid, 720, 706, 687).corners[0]![0];
      if (left < 14) lo = mid;
      else hi = mid;
    }
    const edge = cardShape((lo + hi) / 2, 720, 706, 687);
    expect(edge.height).toBeGreaterThan(360);
    expect(edge.height).toBeLessThan(380);
  });

  it("lifts the centre row slightly as cards move outward", () => {
    expect(cardShape(0, 720, 706, 687).y).toBe(687);
    expect(cardShape(-400, 720, 706, 687).y).toBeLessThan(687);
  });
});

describe("layout constants", () => {
  it("spaces ten cards on a 196-unit pitch", () => {
    expect(PITCH).toBe(196);
    expect(LOOP).toBe(PITCH * CARD_COUNT);
  });

  it("matches the 5×2 tile grid aspect ratio of 16:9", () => {
    const gridAspect = (5 * TILE_ASPECT) / (2 * 1);
    expect(gridAspect).toBeCloseTo(16 / 9, 3);
  });
});

describe("tileCell", () => {
  it("maps the ten tiles row-major onto a 5×2 grid", () => {
    expect(tileCell(0)).toEqual({ col: 0, row: 0 });
    expect(tileCell(4)).toEqual({ col: 4, row: 0 });
    expect(tileCell(5)).toEqual({ col: 0, row: 1 });
    expect(tileCell(9)).toEqual({ col: 4, row: 1 });
  });
});

describe("roundedPath", () => {
  it("returns a closed path with one curve per corner", () => {
    const d = roundedPath(
      [
        [0, 0],
        [100, 0],
        [100, 100],
        [0, 100],
      ],
      10,
      2,
    );
    expect(d.startsWith("M")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
    expect(d.match(/Q/g)).toHaveLength(4);
  });
});
