/**
 * Revision queue: which verses to review now, in what order, and what is coming.
 * Pure logic on top of the SRS state (lib/srs). No I/O, no verse text.
 */
import { LEVELS, type Level, type VerseSrsState } from "../srs/srs";

export interface ReviewItem {
  surah: number;
  verse: number;
  state: VerseSrsState;
}

export interface QueueEntry extends ReviewItem {
  /** Higher means review sooner. */
  priority: number;
  /** Plain-language reasons shown to the user. */
  reasons: string[];
}

const DAY_MS = 24 * 60 * 60 * 1000;
const RECENT_ERROR_WINDOW_DAYS = 7;

/** A verse enters the queue only once it has been reviewed and its date is reached. */
export function isInQueue(item: ReviewItem, now: Date): boolean {
  const { state } = item;
  if (state.repetitions === 0 || state.nextReviewAt === null) return false;
  return new Date(state.nextReviewAt).getTime() <= now.getTime();
}

/** Whole days elapsed since the scheduled date (0 when on time). */
export function daysOverdue(state: VerseSrsState, now: Date): number {
  if (state.nextReviewAt === null) return 0;
  const late = now.getTime() - new Date(state.nextReviewAt).getTime();
  return Math.max(0, Math.floor(late / DAY_MS));
}

function recentErrors(state: VerseSrsState, now: Date): number {
  const since = now.getTime() - RECENT_ERROR_WINDOW_DAYS * DAY_MS;
  return state.errors.filter((e) => new Date(e.at).getTime() >= since).length;
}

const LEVEL_LABELS: Record<Level, string> = {
  discover: "À découvrir",
  learning: "En apprentissage",
  consolidation: "En cours de consolidation",
  review: "À réviser",
  mastered: "Maîtrisé",
};

/**
 * Score: overdue days and recent errors raise priority; a lower mastery level
 * raises it too. Ties are broken by position in the Mushaf, so the order is stable.
 */
export function scoreItem(item: ReviewItem, now: Date): { priority: number; reasons: string[] } {
  const late = daysOverdue(item.state, now);
  const errors = recentErrors(item.state, now);
  const levelRank = LEVELS.length - 1 - LEVELS.indexOf(item.state.level); // mastered = 0, learning = 3

  const reasons: string[] = [];
  if (late > 0) reasons.push(`En retard de ${late} jour${late > 1 ? "s" : ""}`);
  if (errors > 0) reasons.push("Erreur récente");
  reasons.push(`Niveau : ${LEVEL_LABELS[item.state.level]}`);

  return { priority: late * 2 + errors * 3 + levelRank, reasons };
}

/** Verses due now, most urgent first. */
export function buildQueue(items: readonly ReviewItem[], now: Date, limit = 50): QueueEntry[] {
  return items
    .filter((item) => isInQueue(item, now))
    .map((item) => ({ ...item, ...scoreItem(item, now) }))
    .sort((a, b) => b.priority - a.priority || a.surah - b.surah || a.verse - b.verse)
    .slice(0, limit);
}

export interface DayBucket {
  /** 0 = today (includes overdue), 1 = tomorrow, … */
  offset: number;
  count: number;
}

/** How many verses fall due on each of the next `days` days. Overdue verses count as today. */
export function upcoming(items: readonly ReviewItem[], now: Date, days = 7): DayBucket[] {
  const buckets: DayBucket[] = Array.from({ length: days }, (_, offset) => ({ offset, count: 0 }));
  const startOfToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  for (const item of items) {
    const { state } = item;
    if (state.repetitions === 0 || state.nextReviewAt === null) continue;
    const due = new Date(state.nextReviewAt).getTime();
    const offset = Math.floor((due - startOfToday) / DAY_MS);
    const index = Math.min(Math.max(offset, 0), days - 1);
    if (offset < days) buckets[index]!.count += 1;
  }
  return buckets;
}
