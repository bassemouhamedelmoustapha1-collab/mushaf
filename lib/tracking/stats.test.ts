import { describe, expect, it } from "vitest";
import {
  addDays,
  currentStreak,
  goalProgress,
  isIsoDay,
  longestStreak,
  monthGrid,
  recommendations,
  sumWithin,
  weekdayMondayFirst,
  weeklyMinutes,
  type DailyActivity,
} from "./stats";

const set = (...days: string[]) => new Set(days);

describe("dates", () => {
  it("validates ISO days, including impossible dates", () => {
    expect(isIsoDay("2026-12-23")).toBe(true);
    expect(isIsoDay("2026-02-30")).toBe(false);
    expect(isIsoDay("23/12/2026")).toBe(false);
  });

  it("adds days across month and year boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2024-03-01", -1)).toBe("2024-02-29");
  });

  it("puts Monday first", () => {
    expect(weekdayMondayFirst("2026-12-21")).toBe(0); // Monday
    expect(weekdayMondayFirst("2026-12-27")).toBe(6); // Sunday
  });
});

describe("streaks", () => {
  it("counts consecutive days ending today", () => {
    expect(currentStreak(set("2026-12-21", "2026-12-22", "2026-12-23"), "2026-12-23")).toBe(3);
  });

  it("does not break the streak while today is still open", () => {
    expect(currentStreak(set("2026-12-21", "2026-12-22"), "2026-12-23")).toBe(2);
  });

  it("resets when a full day was missed", () => {
    expect(currentStreak(set("2026-12-20", "2026-12-21"), "2026-12-23")).toBe(0);
  });

  it("finds the longest run in history", () => {
    expect(longestStreak(set("2026-01-01", "2026-01-02", "2026-01-03", "2026-02-10", "2026-02-11"))).toBe(3);
    expect(longestStreak(set())).toBe(0);
  });
});

describe("totals and progress", () => {
  const rows: DailyActivity[] = [
    { activity_date: "2026-12-20", minutes: 30, verses_learned: 4, verses_revised: 2 },
    { activity_date: "2026-12-21", minutes: 0, verses_learned: 0, verses_revised: 0 },
    { activity_date: "2026-12-23", minutes: 15, verses_learned: 1, verses_revised: 3 },
  ];

  it("sums only rows inside the range and counts active days", () => {
    const s = sumWithin(rows, "2026-12-20", "2026-12-22");
    expect(s.minutes).toBe(30);
    expect(s.learned).toBe(4);
    expect(s.activeDays).toBe(1);
  });

  it("caps goal progress between 0 and 1", () => {
    expect(goalProgress(5, 10)).toBe(0.5);
    expect(goalProgress(15, 10)).toBe(1);
    expect(goalProgress(3, 0)).toBe(0);
  });

  it("returns the requested number of weeks, oldest first", () => {
    const weeks = weeklyMinutes(rows, "2026-12-23", 4);
    expect(weeks).toHaveLength(4);
    expect(weeks[3]!.weekStart).toBe("2026-12-21");
    expect(weeks[3]!.minutes).toBe(15);
    expect(weeks[2]!.minutes).toBe(30);
  });
});

describe("monthGrid", () => {
  it("covers December 2026 with full Monday-to-Sunday weeks", () => {
    const grid = monthGrid(2026, 12);
    expect(grid.every((w) => w.length === 7)).toBe(true);
    expect(grid[0]![0]!.day).toBe("2026-11-30"); // Monday before Dec 1
    expect(grid[grid.length - 1]![6]!.day).toBe("2027-01-03");
    const inMonth = grid.flat().filter((c) => c.inMonth);
    expect(inMonth).toHaveLength(31);
  });
});

describe("recommendations", () => {
  it("prioritises due revisions and never blames a missed day", () => {
    const tips = recommendations({ versesToday: 0, goal: 5, dueRevisions: 4, streak: 0, activeToday: false });
    expect(tips[0]).toMatch(/4 verset/);
    expect(tips.join(" ")).not.toMatch(/manqu|raté|perdu/);
  });

  it("reports the remaining verses toward the goal", () => {
    const tips = recommendations({ versesToday: 2, goal: 5, dueRevisions: 0, streak: 1, activeToday: true });
    expect(tips.join(" ")).toMatch(/3 verset/);
  });
});
