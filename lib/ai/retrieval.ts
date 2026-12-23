import type { Lesson } from "../tajwid/lessons";

/**
 * Retrieval for the tutor (the R of RAG). It searches only the verified
 * teaching lessons and returns their ids, so every answer can cite its source.
 * Scoring is plain keyword overlap: no model, no network, deterministic.
 */

export interface RetrievedPassage {
  lessonId: string;
  title: string;
  /** Text the tutor may quote: the rule bodies of the lesson. */
  text: string;
  score: number;
}

/** Lowercases, strips accents and punctuation, and splits into words of 3+ letters. */
export function tokenize(input: string): string[] {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);
}

function lessonText(lesson: Lesson): string {
  return [lesson.title, lesson.summary, ...lesson.rules.map((r) => `${r.title} ${r.body}`)].join(" ");
}

/**
 * Returns the `limit` lessons that share the most words with the question.
 * Lessons with no shared word are dropped: the tutor must say it does not know
 * rather than answer from nothing.
 */
export function retrieveLessonContext(
  question: string,
  lessons: readonly Lesson[],
  limit = 3,
): RetrievedPassage[] {
  const queryWords = new Set(tokenize(question));
  if (queryWords.size === 0) return [];

  const scored: RetrievedPassage[] = [];
  for (const lesson of lessons) {
    const words = new Set(tokenize(lessonText(lesson)));
    let score = 0;
    for (const w of queryWords) if (words.has(w)) score += 1;
    if (score > 0) {
      scored.push({ lessonId: lesson.id, title: lesson.title, text: lessonText(lesson), score });
    }
  }

  return scored.sort((a, b) => b.score - a.score || a.lessonId.localeCompare(b.lessonId)).slice(0, limit);
}
