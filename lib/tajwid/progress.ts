/**
 * Tajwid progress: scoring exercises, completion, and lesson unlocking.
 * Pure logic. Persistence (tajwid_progress) comes with the database step.
 */
import { LESSONS, type Exercise, type Lesson } from "./lessons";

export const PASS_SCORE = 80;

export interface LessonProgress {
  lessonId: string;
  /** 0 to 100, from the last attempt. */
  score: number;
  completed: boolean;
}

/** Score in percent from the answers given, one per exercise (null = unanswered). */
export function scoreAnswers(exercises: readonly Exercise[], answers: readonly (number | null)[]): number {
  if (exercises.length === 0) return 0;
  const correct = exercises.filter((ex, i) => answers[i] === ex.answer).length;
  return Math.round((correct / exercises.length) * 100);
}

export function isPassing(score: number): boolean {
  return score >= PASS_SCORE;
}

/**
 * A lesson is unlocked when it is the first one, or when every earlier lesson
 * has been completed. Lessons are unlocked in order, never skipped.
 */
export function isUnlocked(lesson: Lesson, progress: readonly LessonProgress[]): boolean {
  const earlier = LESSONS.filter((l) => l.position < lesson.position);
  return earlier.every((l) => progress.some((p) => p.lessonId === l.id && p.completed));
}

/** Completed lessons over total, as a whole percentage. */
export function overallPercent(progress: readonly LessonProgress[]): number {
  const done = progress.filter((p) => p.completed).length;
  return Math.round((done / LESSONS.length) * 100);
}
