import { describe, expect, it } from "vitest";
import { classifyTutorStatus, recognitionFailure, tutorFailure } from "./errors";
import { retrieveLessonContext, tokenize } from "./retrieval";
import { notConfiguredRecognition, notConfiguredTutor, validateQuestion } from "./providers";
import { LESSONS } from "../tajwid/lessons";

describe("classifyTutorStatus", () => {
  it("treats missing or wrong keys as not configured", () => {
    expect(classifyTutorStatus(401)).toBe("not_configured");
    expect(classifyTutorStatus(403)).toBe("not_configured");
  });

  it("keeps bad input apart from provider failures", () => {
    expect(classifyTutorStatus(400)).toBe("invalid_input");
    expect(classifyTutorStatus(422)).toBe("invalid_input");
    expect(classifyTutorStatus(500)).toBe("provider_error");
    expect(classifyTutorStatus(503)).toBe("provider_error");
  });

  it("reports rate limits on their own", () => {
    expect(classifyTutorStatus(429)).toBe("rate_limited");
  });
});

describe("failures carry a French message and no invented result", () => {
  it("builds tutor and recognition failures", () => {
    const t = tutorFailure("rate_limited");
    expect(t.ok).toBe(false);
    expect(t.message.length).toBeGreaterThan(0);
    const r = recognitionFailure("no_speech");
    expect(r.ok).toBe(false);
    expect(r.kind).toBe("no_speech");
  });
});

describe("validateQuestion", () => {
  it("rejects empty and overlong questions", () => {
    expect(validateQuestion("   ")).toBe("invalid_input");
    expect(validateQuestion("a".repeat(801))).toBe("invalid_input");
  });

  it("accepts a normal question", () => {
    expect(validateQuestion("Qu'est-ce que le Madd ?")).toBeNull();
  });
});

describe("unconfigured adapters", () => {
  it("tutor answers not_configured for a valid question", async () => {
    const res = await notConfiguredTutor.answer("Qu'est-ce que la Qalqalah ?", []);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.kind).toBe("not_configured");
  });

  it("tutor still reports invalid input before anything else", async () => {
    const res = await notConfiguredTutor.answer("", []);
    if (!res.ok) expect(res.kind).toBe("invalid_input");
  });

  it("recognition never returns a transcript or score", async () => {
    const res = await notConfiguredRecognition.recognize(new ArrayBuffer(8), "");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.kind).toBe("not_configured");
  });
});

describe("tokenize", () => {
  it("removes accents, case and short words", () => {
    expect(tokenize("Qalqalah, Ça est là !")).toEqual(["qalqalah", "est"]);
  });
});

describe("retrieveLessonContext", () => {
  it("finds the lesson that matches the question", () => {
    const hits = retrieveLessonContext("Quelles sont les lettres de la Qalqalah ?", LESSONS);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0]!.lessonId).toBe("qalqalah");
  });

  it("returns nothing for a question with no shared word", () => {
    expect(retrieveLessonContext("zzzz qqqq", LESSONS)).toEqual([]);
  });

  it("returns nothing for an empty question", () => {
    expect(retrieveLessonContext("", LESSONS)).toEqual([]);
  });

  it("respects the limit", () => {
    const hits = retrieveLessonContext("règle lettres tajwid exercice", LESSONS, 2);
    expect(hits.length).toBeLessThanOrEqual(2);
  });
});
