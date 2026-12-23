/**
 * Curved carousel geometry, in "units" (1 unit = 1/1440 of the design frame width).
 * Pure functions: no DOM, no time. The hero draws the result each frame.
 */

export const PITCH = 196;
export const CARD_COUNT = 10;
export const LOOP = PITCH * CARD_COUNT;
export const SCROLL_SPEED = 50; // units per second

export const TILE_ASPECT = 384 / 540; // width / height of one tile in the 5×2 grid
export const GRID_COLS = 5;
export const GRID_ROWS = 2;

/** Wraps an offset into [-LOOP/2, LOOP/2) so the row loops seamlessly. */
export function wrap(value: number, period: number = LOOP): number {
  const m = ((value % period) + period) % period;
  return m >= period / 2 ? m - period : m;
}

export interface CardShape {
  /** Horizontal centre after the curve push. */
  x: number;
  /** Vertical centre. */
  y: number;
  /** Width of the card at its centre line. */
  width: number;
  /** Tallest edge, used to size the video tile. */
  height: number;
  /** Corners, clockwise from top-left. */
  corners: [number, number][];
}

/**
 * Geometry of one card from its unpushed offset `t` relative to the centre `cx`.
 * `norm` is the normalising distance (706 on the desktop frame), `cy0` the base row.
 */
export function cardShape(t: number, cx: number, norm: number, cy0: number): CardShape {
  const x = cx + t * (1 + 0.083 * Math.pow(t / norm, 2));
  const d = Math.abs(x - cx) / norm;
  const width = 170 + 48 * d * d;

  const left = x - width / 2;
  const right = x + width / 2;
  const qLeft = Math.abs(left - cx) / norm;
  const qRight = Math.abs(right - cx) / norm;
  const hLeft = 280 + 92 * Math.pow(qLeft, 2.6);
  const hRight = 280 + 92 * Math.pow(qRight, 2.6);
  const y = cy0 - 12 * d * d;

  return {
    x,
    y,
    width,
    height: Math.max(hLeft, hRight),
    corners: [
      [left, y - hLeft / 2],
      [right, y - hRight / 2],
      [right, y + hRight / 2],
      [left, y + hLeft / 2],
    ],
  };
}

/** Column and row of a tile in the 5×2 grid, row-major. */
export function tileCell(index: number): { col: number; row: number } {
  return { col: index % GRID_COLS, row: Math.floor(index / GRID_COLS) };
}

/**
 * SVG-style path for a quadrilateral with rounded corners of radius `r`.
 * `scale` converts units to pixels.
 */
export function roundedPath(points: readonly [number, number][], r: number, scale: number): string {
  const n = points.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p = points[i]!;
    const prev = points[(i - 1 + n) % n]!;
    const next = points[(i + 1) % n]!;
    const ax = prev[0] - p[0];
    const ay = prev[1] - p[1];
    const bx = next[0] - p[0];
    const by = next[1] - p[1];
    const la = Math.hypot(ax, ay);
    const lb = Math.hypot(bx, by);
    const ra = Math.min(r, la / 2);
    const rb = Math.min(r, lb / 2);
    const p1x = p[0] + (ax / la) * ra;
    const p1y = p[1] + (ay / la) * ra;
    const p2x = p[0] + (bx / lb) * rb;
    const p2y = p[1] + (by / lb) * rb;
    d += `${i === 0 ? "M" : "L"}${p1x * scale},${p1y * scale} Q${p[0] * scale},${p[1] * scale} ${p2x * scale},${p2y * scale} `;
  }
  return `${d}Z`;
}
