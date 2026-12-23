import { describe, expect, it } from "vitest";
import { OnboardingValidationError, generatePlan, parseAnswers, type OnboardingAnswers } from "./plan";

const valid: OnboardingAnswers = {
  arabicReading: "fluent",
  memorization: "juz30",
  tajwid: "advanced",
  language: "fr",
  dailyMinutes: 20,
  dailyVersesGoal: null,
};

describe("parseAnswers", () => {
  it("accepts a complete valid answer set", () => {
    const a = parseAnswers(valid);
    expect(a.dailyMinutes).toBe(20);
    expect(a.dailyVersesGoal).toBeNull();
  });

  it("converts numeric strings from form data", () => {
    const a = parseAnswers({ ...valid, dailyMinutes: "30", dailyVersesGoal: "5" });
    expect(a.dailyMinutes).toBe(30);
    expect(a.dailyVersesGoal).toBe(5);
  });

  it("rejects unknown enum values", () => {
    expect(() => parseAnswers({ ...valid, language: "de" })).toThrow(OnboardingValidationError);
    expect(() => parseAnswers({ ...valid, arabicReading: "expert" })).toThrow(OnboardingValidationError);
  });

  it("rejects out-of-range minutes and goals", () => {
    expect(() => parseAnswers({ ...valid, dailyMinutes: 4 })).toThrow(OnboardingValidationError);
    expect(() => parseAnswers({ ...valid, dailyMinutes: 481 })).toThrow(OnboardingValidationError);
    expect(() => parseAnswers({ ...valid, dailyMinutes: 10.5 })).toThrow(OnboardingValidationError);
    expect(() => parseAnswers({ ...valid, dailyVersesGoal: 0 })).toThrow(OnboardingValidationError);
    expect(() => parseAnswers({ ...valid, dailyVersesGoal: 301 })).toThrow(OnboardingValidationError);
  });
});

describe("generatePlan", () => {
  it("starts with the alphabet for a beginner", () => {
    const plan = generatePlan({ ...valid, arabicReading: "none", memorization: "none", tajwid: "none" });
    expect(plan.startingPoint).toBe("alphabet");
    expect(plan.modules[0]).toBe("Alphabet arabe");
    expect(plan.modules).toContain("Bases du Tajwid");
    expect(plan.startSurah).toBe(114);
  });

  it("skips the alphabet for a fluent reader", () => {
    const plan = generatePlan(valid);
    expect(plan.startingPoint).toBe("memorization");
    expect(plan.modules).not.toContain("Alphabet arabe");
    expect(plan.modules).not.toContain("Lecture du Mushaf");
  });

  it("asks for a placement check when memorization is partial or advanced", () => {
    const plan = generatePlan({ ...valid, memorization: "partial" });
    expect(plan.startSurah).toBeNull();
    expect(plan.notes.join(" ")).toMatch(/placement/);
  });

  it("derives the verse goal from the time available when no goal is given", () => {
    const plan = generatePlan({ ...valid, dailyMinutes: 40, dailyVersesGoal: null });
    expect(plan.dailyVersesGoal).toBe(10);
  });

  it("keeps an explicit goal and warns when it is far above the time available", () => {
    const plan = generatePlan({ ...valid, dailyMinutes: 10, dailyVersesGoal: 30 });
    expect(plan.dailyVersesGoal).toBe(30);
    expect(plan.notes.join(" ")).toMatch(/ambitieux/);
  });

  it("never returns a goal below one verse", () => {
    const plan = generatePlan({ ...valid, dailyMinutes: 5, dailyVersesGoal: null });
    expect(plan.dailyVersesGoal).toBeGreaterThanOrEqual(1);
  });
});
