import { describe, expect, it } from "vitest";
import { buildQueue, daysOverdue, isInQueue, upcoming, type ReviewItem } from "./queue";
import { applyReview, newVerseState } from "../srs/srs";

const now = new Date("2026-12-23T12:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
const at = (days: number) => new Date(now.getTime() + days * DAY);

/** A verse reviewed once, scheduled `intervalDays` after `reviewedDaysAgo` days ago. */
function reviewed(surah: number, verse: number, nextInDays: number, level: "learning" | "review" = "learning"): ReviewItem {
  const base = applyReview(newVerseState(), "unaided", at(-1));
  return {
    surah,
    verse,
    state: { ...base, level, nextReviewAt: at(nextInDays).toISOString() },
  };
}

describe("isInQueue", () => {
  it("excludes verses never reviewed", () => {
    expect(isInQueue({ surah: 1, verse: 1, state: newVerseState() }, now)).toBe(false);
  });

  it("includes verses whose date has been reached", () => {
    expect(isInQueue(reviewed(1, 1, 0), now)).toBe(true);
    expect(isInQueue(reviewed(1, 1, 2), now)).toBe(false);
  });
});

describe("daysOverdue", () => {
  it("counts whole days late and never goes negative", () => {
    expect(daysOverdue(reviewed(1, 1, -3).state, now)).toBe(3);
    expect(daysOverdue(reviewed(1, 1, 2).state, now)).toBe(0);
  });
});

describe("buildQueue", () => {
  it("puts the most overdue verse first", () => {
    const queue = buildQueue([reviewed(2, 1, -1), reviewed(2, 2, -5), reviewed(2, 3, 0)], now);
    expect(queue.map((q) => q.verse)).toEqual([2, 1, 3]);
  });

  it("raises verses with recent errors", () => {
    const failed = applyReview(reviewed(3, 1, -1).state, "failed", at(-1));
    const scheduled = { ...failed, nextReviewAt: at(0).toISOString() };
    const plain = reviewed(3, 2, 0);
    const queue = buildQueue([plain, { surah: 3, verse: 1, state: scheduled }], now);
    expect(queue[0]!.verse).toBe(1);
    expect(queue[0]!.reasons.join(" ")).toMatch(/Erreur récente/);
  });

  it("explains lateness in plain language", () => {
    const [entry] = buildQueue([reviewed(4, 4, -2)], now);
    expect(entry!.reasons[0]).toBe("En retard de 2 jours");
  });

  it("breaks ties by Mushaf position and respects the limit", () => {
    const queue = buildQueue([reviewed(5, 2, 0), reviewed(5, 1, 0), reviewed(4, 9, 0)], now, 2);
    expect(queue.map((q) => `${q.surah}:${q.verse}`)).toEqual(["4:9", "5:1"]);
  });

  it("returns an empty queue when nothing is due", () => {
    expect(buildQueue([reviewed(1, 1, 3)], now)).toEqual([]);
  });
});

describe("upcoming", () => {
  it("buckets due verses by day, with overdue counted as today", () => {
    const buckets = upcoming([reviewed(1, 1, -4), reviewed(1, 2, 0), reviewed(1, 3, 2), reviewed(1, 4, 30)], now, 7);
    expect(buckets[0]!.count).toBe(2);
    expect(buckets[2]!.count).toBe(1);
    expect(buckets.reduce((sum, b) => sum + b.count, 0)).toBe(3);
  });

  it("ignores verses never reviewed", () => {
    const buckets = upcoming([{ surah: 1, verse: 1, state: newVerseState() }], now, 7);
    expect(buckets.every((b) => b.count === 0)).toBe(true);
  });
});
