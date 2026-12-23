import { describe, expect, it } from "vitest";
import {
  EASE_MAX,
  EASE_MIN,
  applyReview,
  isDue,
  newVerseState,
  successRate,
} from "./srs";

const t0 = new Date("2026-01-01T08:00:00Z");
const day = (n: number) => new Date(t0.getTime() + n * 24 * 60 * 60 * 1000);

describe("applyReview — mastery rules", () => {
  it("never masters a verse after a single unaided success", () => {
    const s = applyReview(newVerseState(), "unaided", t0);
    expect(s.level).not.toBe("mastered");
    expect(s.level).toBe("consolidation");
  });

  it("masters a verse after three consecutive unaided successes", () => {
    let s = newVerseState();
    s = applyReview(s, "unaided", day(0));
    s = applyReview(s, "unaided", day(1));
    s = applyReview(s, "unaided", day(4));
    expect(s.consecutiveSuccesses).toBe(3);
    expect(s.level).toBe("mastered");
  });

  it("assisted recitations never reach mastery", () => {
    let s = newVerseState();
    for (let i = 0; i < 10; i++) s = applyReview(s, "assisted", day(i));
    expect(s.level).not.toBe("mastered");
    expect(s.level).toBe("learning");
    expect(s.consecutiveSuccesses).toBe(0);
  });

  it("assisted recitation caps a higher level at consolidation", () => {
    let s = newVerseState();
    s = applyReview(s, "unaided", day(0));
    s = applyReview(s, "unaided", day(1));
    expect(s.level).toBe("review");
    s = applyReview(s, "assisted", day(2));
    expect(s.level).toBe("consolidation");
  });

  it("assisted recitation keeps an existing streak without extending it", () => {
    let s = newVerseState();
    s = applyReview(s, "unaided", day(0));
    s = applyReview(s, "unaided", day(1));
    s = applyReview(s, "assisted", day(2));
    expect(s.consecutiveSuccesses).toBe(2);
    expect(s.successes).toBe(2);
  });
});

describe("applyReview — failures", () => {
  it("resets the streak and lowers the level by one step", () => {
    let s = newVerseState();
    s = applyReview(s, "unaided", day(0));
    s = applyReview(s, "unaided", day(1));
    s = applyReview(s, "unaided", day(4));
    expect(s.level).toBe("mastered");

    s = applyReview(s, "failed", day(5));
    expect(s.consecutiveSuccesses).toBe(0);
    expect(s.level).toBe("review");
    expect(s.intervalDays).toBe(1);
  });

  it("records each failure in the error history", () => {
    let s = newVerseState();
    s = applyReview(s, "failed", day(0));
    s = applyReview(s, "failed", day(1));
    expect(s.errors).toHaveLength(2);
    expect(s.errors[1]?.at).toBe(day(1).toISOString());
  });

  it("keeps the ease factor within its bounds", () => {
    let s = newVerseState();
    for (let i = 0; i < 30; i++) s = applyReview(s, "failed", day(i));
    expect(s.easeFactor).toBeGreaterThanOrEqual(EASE_MIN);
    let u = newVerseState();
    for (let i = 0; i < 30; i++) u = applyReview(u, "unaided", day(i));
    expect(u.easeFactor).toBeLessThanOrEqual(EASE_MAX);
  });
});

describe("applyReview — scheduling and bookkeeping", () => {
  it("schedules the next review after the interval", () => {
    const s = applyReview(newVerseState(), "unaided", t0);
    expect(s.nextReviewAt).toBe(day(1).toISOString());
  });

  it("does not mutate the input state", () => {
    const before = newVerseState();
    const snapshot = JSON.stringify(before);
    applyReview(before, "failed", t0);
    expect(JSON.stringify(before)).toBe(snapshot);
  });

  it("computes the success rate and returns null before any review", () => {
    expect(successRate(newVerseState())).toBeNull();
    let s = newVerseState();
    s = applyReview(s, "unaided", day(0));
    s = applyReview(s, "failed", day(1));
    expect(successRate(s)).toBe(0.5);
  });

  it("marks a new verse as due and a scheduled one as due only when its date is reached", () => {
    const fresh = newVerseState();
    expect(isDue(fresh, t0)).toBe(true);

    const s = applyReview(newVerseState(), "unaided", t0);
    expect(isDue(s, day(0))).toBe(false);
    expect(isDue(s, day(1))).toBe(true);
  });
});
