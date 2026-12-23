/**
 * Spaced-repetition engine for verse memorization.
 *
 * Pure functions only: no I/O, no clock access (time is passed in).
 *
 * Rules (see docs in ARCHITECTURE.md, section 5):
 * - A single successful recitation never makes a verse "mastered".
 * - A verse becomes "mastered" only after 3 consecutive unaided successes
 *   whose spacing is at least MASTERY_MIN_INTERVAL_DAYS.
 * - An assisted recitation is a partial success: it does not advance mastery
 *   and it caps the level at "consolidation".
 * - A failure resets the streak, lowers the level by one step and records an error.
 */

export const LEVELS = [
  "discover", // À découvrir
  "learning", // En apprentissage
  "consolidation", // En cours de consolidation
  "review", // À réviser
  "mastered", // Maîtrisé
] as const;

export type Level = (typeof LEVELS)[number];

export type Outcome = "unaided" | "assisted" | "failed";

export interface VerseSrsState {
  level: Level;
  /** Total number of reviews recorded. */
  repetitions: number;
  /** Number of reviews that ended in an unaided success. */
  successes: number;
  /** Current run of consecutive unaided successes. */
  consecutiveSuccesses: number;
  /** SM-2 style ease factor, bounded to [EASE_MIN, EASE_MAX]. */
  easeFactor: number;
  /** Current interval in days until the next review. */
  intervalDays: number;
  /** Error history: one entry per failure, with timestamp. */
  errors: { at: string }[];
  lastReviewedAt: string | null;
  nextReviewAt: string | null;
}

export const EASE_MIN = 1.3;
export const EASE_MAX = 3.0;
export const EASE_DEFAULT = 2.5;
export const MASTERY_STREAK = 3;
export const MASTERY_MIN_INTERVAL_DAYS = 3;
export const MAX_INTERVAL_DAYS = 365;

const DAY_MS = 24 * 60 * 60 * 1000;

export function newVerseState(): VerseSrsState {
  return {
    level: "discover",
    repetitions: 0,
    successes: 0,
    consecutiveSuccesses: 0,
    easeFactor: EASE_DEFAULT,
    intervalDays: 0,
    errors: [],
    lastReviewedAt: null,
    nextReviewAt: null,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function levelIndex(level: Level): number {
  return LEVELS.indexOf(level);
}

function levelAt(index: number): Level {
  return LEVELS[clamp(index, 0, LEVELS.length - 1)] ?? "discover";
}

/** Level implied by a run of unaided successes, before any cap. */
function levelFromStreak(streak: number, intervalDays: number): Level {
  if (streak === 0) return "learning";
  if (streak === 1) return "consolidation";
  if (streak === 2) return "review";
  return intervalDays >= MASTERY_MIN_INTERVAL_DAYS ? "mastered" : "review";
}

/**
 * Applies one review outcome and returns the new state.
 * The input state is never mutated.
 */
export function applyReview(
  state: VerseSrsState,
  outcome: Outcome,
  now: Date,
): VerseSrsState {
  const at = now.toISOString();
  const base: VerseSrsState = {
    ...state,
    repetitions: state.repetitions + 1,
    lastReviewedAt: at,
    errors: [...state.errors],
  };

  let next: VerseSrsState;

  switch (outcome) {
    case "failed": {
      const previous = levelIndex(state.level);
      // Never drop below "learning" once the verse has been attempted.
      const lowered = state.repetitions === 0 ? "learning" : levelAt(previous - 1);
      next = {
        ...base,
        level: lowered === "discover" ? "learning" : lowered,
        consecutiveSuccesses: 0,
        easeFactor: clamp(state.easeFactor - 0.2, EASE_MIN, EASE_MAX),
        intervalDays: 1,
        errors: [...base.errors, { at }],
      };
      break;
    }

    case "assisted": {
      // Partial success: keeps the streak, does not advance mastery.
      const interval = Math.max(1, Math.round(Math.max(state.intervalDays, 1) / 2));
      const capped = Math.min(levelIndex(state.level), levelIndex("consolidation"));
      const level = state.repetitions === 0 ? "learning" : levelAt(capped);
      next = { ...base, level, intervalDays: interval };
      break;
    }

    case "unaided": {
      const streak = state.consecutiveSuccesses + 1;
      const ease = clamp(state.easeFactor + 0.1, EASE_MIN, EASE_MAX);
      let interval: number;
      if (streak === 1) interval = 1;
      else if (streak === 2) interval = 3;
      else interval = Math.round(state.intervalDays * ease);
      interval = clamp(interval, 1, MAX_INTERVAL_DAYS);

      next = {
        ...base,
        successes: state.successes + 1,
        consecutiveSuccesses: streak,
        easeFactor: ease,
        intervalDays: interval,
        level: levelFromStreak(streak, interval),
      };
      break;
    }
  }

  next.nextReviewAt = new Date(now.getTime() + next.intervalDays * DAY_MS).toISOString();
  return next;
}

/** Success rate in [0, 1], or null when no review has been recorded yet. */
export function successRate(state: VerseSrsState): number | null {
  if (state.repetitions === 0) return null;
  return state.successes / state.repetitions;
}

/** A verse is due when its next review date is reached (or it has never been scheduled). */
export function isDue(state: VerseSrsState, now: Date): boolean {
  if (state.nextReviewAt === null) return state.repetitions === 0;
  return new Date(state.nextReviewAt).getTime() <= now.getTime();
}
