import { describe, expect, it } from "vitest";
import { LESSONS, findLesson } from "./lessons";
import { PASS_SCORE, isPassing, isUnlocked, overallPercent, scoreAnswers, type LessonProgress } from "./progress";

describe("lesson content integrity", () => {
  it("has unique ids and consecutive positions", () => {
    const ids = LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(LESSONS.map((l) => l.position)).toEqual(LESSONS.map((_, i) => i + 1));
  });

  it("gives every exercise a valid correct answer", () => {
    for (const lesson of LESSONS) {
      for (const ex of lesson.exercises) {
        expect(ex.answer).toBeGreaterThanOrEqual(0);
        expect(ex.answer).toBeLessThan(ex.choices.length);
      }
    }
  });

  it("has at least one exercise per lesson", () => {
    for (const lesson of LESSONS) expect(lesson.exercises.length).toBeGreaterThan(0);
  });

  it("ships no Quranic examples until they come from the verified source", () => {
    for (const lesson of LESSONS) expect(lesson.examples).toEqual([]);
  });

  it("states the correct letter sets for the nun sakinah rules", () => {
    const text = findLesson("nun-sakinah-tanwin")!.rules.map((r) => r.body).join(" ");
    expect(text).toContain("ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك");
    expect(text).toContain("ء هـ ع ح غ خ");
  });
});

describe("scoreAnswers", () => {
  const exercises = findLesson("nun-sakinah-tanwin")!.exercises;

  it("returns the share of correct answers", () => {
    const correct = exercises.map((e) => e.answer);
    expect(scoreAnswers(exercises, correct)).toBe(100);
    expect(scoreAnswers(exercises, [correct[0]!, null, null])).toBe(33);
  });

  it("counts unanswered exercises as wrong", () => {
    expect(scoreAnswers(exercises, [])).toBe(0);
  });

  it("uses the pass threshold", () => {
    expect(isPassing(PASS_SCORE)).toBe(true);
    expect(isPassing(PASS_SCORE - 1)).toBe(false);
  });
});

describe("isUnlocked", () => {
  const first = LESSONS[0]!;
  const third = LESSONS[2]!;

  it("unlocks the first lesson without any progress", () => {
    expect(isUnlocked(first, [])).toBe(true);
  });

  it("keeps later lessons locked until earlier ones are completed", () => {
    expect(isUnlocked(third, [])).toBe(false);
    const progress: LessonProgress[] = [{ lessonId: first.id, score: 100, completed: true }];
    expect(isUnlocked(third, progress)).toBe(false);
    expect(isUnlocked(LESSONS[1]!, progress)).toBe(true);
  });
});

describe("overallPercent", () => {
  it("is zero with no completed lessons and 100 when all are complete", () => {
    expect(overallPercent([])).toBe(0);
    const all = LESSONS.map((l) => ({ lessonId: l.id, score: 100, completed: true }));
    expect(overallPercent(all)).toBe(100);
  });
});
