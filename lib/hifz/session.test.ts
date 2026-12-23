import { describe, expect, it } from "vitest";
import {
  STAGE_IDS,
  allRated,
  applyEvaluation,
  maskRatio,
  nextStage,
  previousStage,
  validateSelection,
  versesInSelection,
} from "./session";
import { newVerseState } from "../srs/srs";

const now = new Date("2026-12-23T10:00:00Z");

describe("stage transitions", () => {
  it("walks the eight stages in order", () => {
    expect(STAGE_IDS).toHaveLength(8);
    let stage: (typeof STAGE_IDS)[number] | null = "selection";
    const visited: string[] = [];
    while (stage) {
      visited.push(stage);
      stage = nextStage(stage);
    }
    expect(visited).toEqual([...STAGE_IDS]);
  });

  it("has no next stage after validation and no previous before selection", () => {
    expect(nextStage("validation")).toBeNull();
    expect(previousStage("selection")).toBeNull();
  });

  it("goes back one stage", () => {
    expect(previousStage("unaided")).toBe("assisted");
  });
});

describe("validateSelection", () => {
  it("accepts a normal range", () => {
    expect(validateSelection({ surah: 2, fromVerse: 1, toVerse: 5 })).toBeNull();
  });

  it("rejects an unknown surah", () => {
    expect(validateSelection({ surah: 0, fromVerse: 1, toVerse: 1 })).toBe("surah");
    expect(validateSelection({ surah: 115, fromVerse: 1, toVerse: 1 })).toBe("surah");
  });

  it("rejects a range that ends before it starts", () => {
    expect(validateSelection({ surah: 1, fromVerse: 5, toVerse: 3 })).toBe("range_order");
  });

  it("rejects passages longer than 20 verses", () => {
    expect(validateSelection({ surah: 2, fromVerse: 1, toVerse: 21 })).toBe("range_size");
    expect(validateSelection({ surah: 2, fromVerse: 1, toVerse: 20 })).toBeNull();
  });

  it("lists the verses of a valid selection", () => {
    expect(versesInSelection({ surah: 1, fromVerse: 2, toVerse: 4 })).toEqual([2, 3, 4]);
  });
});

describe("maskRatio", () => {
  it("hides more words each round, ending fully hidden", () => {
    expect(maskRatio(0, 4)).toBe(0);
    expect(maskRatio(1, 4)).toBeCloseTo(0.33, 2);
    expect(maskRatio(3, 4)).toBe(1);
  });

  it("stays within [0, 1] for out-of-range rounds", () => {
    expect(maskRatio(-1, 4)).toBe(0);
    expect(maskRatio(10, 4)).toBe(1);
  });
});

describe("evaluation", () => {
  it("requires every verse of the selection to be rated", () => {
    expect(allRated([1, 2], { 1: "unaided" })).toBe(false);
    expect(allRated([1, 2], { 1: "unaided", 2: "failed" })).toBe(true);
  });

  it("never masters a verse after one unaided rating", () => {
    const after = applyEvaluation({ 7: newVerseState() }, { 7: "unaided" }, now);
    expect(after[7]!.level).not.toBe("mastered");
    expect(after[7]!.consecutiveSuccesses).toBe(1);
  });

  it("creates a state for a verse seen for the first time", () => {
    const after = applyEvaluation({}, { 3: "failed" }, now);
    expect(after[3]!.errors).toHaveLength(1);
  });

  it("leaves verses without a rating unchanged", () => {
    const base = { 4: newVerseState() };
    const after = applyEvaluation(base, { 5: "unaided" }, now);
    expect(after[4]).toBe(base[4]);
  });
});
