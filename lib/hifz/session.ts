/**
 * Memorization session: the eight stages, their transitions, passage selection
 * and evaluation. Pure logic, no I/O. Verse text is never handled here.
 */
import { applyReview, newVerseState, type Outcome, type VerseSrsState } from "../srs/srs";
import { SURAH_COUNT } from "../quran/repository";

export const STAGE_IDS = [
  "selection",
  "discovery",
  "listening",
  "guided",
  "assisted",
  "unaided",
  "evaluation",
  "validation",
] as const;

export type StageId = (typeof STAGE_IDS)[number];

export interface StageInfo {
  id: StageId;
  title: string;
  description: string;
}

export const STAGES: readonly StageInfo[] = [
  { id: "selection", title: "Sélection", description: "Choisissez une sourate et une plage de versets, ou laissez le professeur proposer un passage." },
  { id: "discovery", title: "Découverte", description: "Lisez le passage avec sa traduction et écoutez-le une première fois." },
  { id: "listening", title: "Écoute répétée", description: "Répétez chaque verset plusieurs fois, à votre rythme." },
  { id: "guided", title: "Mémorisation guidée", description: "Le texte est masqué progressivement, mot après mot." },
  { id: "assisted", title: "Récitation assistée", description: "Récitez à voix haute avec le texte visible en partie." },
  { id: "unaided", title: "Récitation sans aide", description: "Récitez sans voir le texte." },
  { id: "evaluation", title: "Évaluation", description: "Indiquez, pour chaque verset, comment il s'est passé." },
  { id: "validation", title: "Validation", description: "Les versets sont enregistrés selon les critères de maîtrise." },
];

export function stageIndex(id: StageId): number {
  return STAGE_IDS.indexOf(id);
}

export function nextStage(current: StageId): StageId | null {
  const i = stageIndex(current);
  return i < STAGE_IDS.length - 1 ? STAGE_IDS[i + 1]! : null;
}

export function previousStage(current: StageId): StageId | null {
  const i = stageIndex(current);
  return i > 0 ? STAGE_IDS[i - 1]! : null;
}

/** Largest surah (Al-Baqarah) has 286 verses: an upper bound used before verse counts are imported. */
export const MAX_VERSES_PER_SURAH = 286;

export type Selection = { surah: number; fromVerse: number; toVerse: number };

export type SelectionError =
  | "surah"
  | "range_start"
  | "range_order"
  | "range_size";

/** Checks a passage choice. Returns the first problem found, or null when valid. */
export function validateSelection(sel: Selection, maxVersesPerSurah = MAX_VERSES_PER_SURAH): SelectionError | null {
  if (!Number.isInteger(sel.surah) || sel.surah < 1 || sel.surah > SURAH_COUNT) return "surah";
  if (!Number.isInteger(sel.fromVerse) || sel.fromVerse < 1 || sel.fromVerse > maxVersesPerSurah) return "range_start";
  if (!Number.isInteger(sel.toVerse) || sel.toVerse < sel.fromVerse || sel.toVerse > maxVersesPerSurah) return "range_order";
  // A session covers a manageable passage; very long ranges are split across sessions.
  if (sel.toVerse - sel.fromVerse + 1 > 20) return "range_size";
  return null;
}

export const SELECTION_MESSAGES: Record<SelectionError, string> = {
  surah: "Choisissez une sourate entre 1 et 114.",
  range_start: "Le premier verset doit être un numéro valide.",
  range_order: "Le dernier verset doit être égal ou supérieur au premier.",
  range_size: "Un passage fait au maximum 20 versets. Découpez-le en plusieurs séances.",
};

/** Verse numbers covered by a valid selection. */
export function versesInSelection(sel: Selection): number[] {
  const verses: number[] = [];
  for (let v = sel.fromVerse; v <= sel.toVerse; v++) verses.push(v);
  return verses;
}

/**
 * Share of words hidden during guided memorization, for round `round` (0-based)
 * out of `rounds`. Starts at 0 and reaches 1 (fully hidden) on the last round.
 */
export function maskRatio(round: number, rounds: number): number {
  if (rounds <= 1) return round >= 1 ? 1 : 0;
  const clamped = Math.min(Math.max(round, 0), rounds - 1);
  return Math.round((clamped / (rounds - 1)) * 100) / 100;
}

export type Ratings = Record<number, Outcome>;

export function allRated(verses: number[], ratings: Ratings): boolean {
  return verses.every((v) => ratings[v] !== undefined);
}

/**
 * Applies the evaluation to each verse's SRS state. Mastery is decided only by
 * applyReview (lib/srs): a single success never validates a verse.
 */
export function applyEvaluation(
  states: Record<number, VerseSrsState>,
  ratings: Ratings,
  now: Date,
): Record<number, VerseSrsState> {
  const next: Record<number, VerseSrsState> = { ...states };
  for (const [verse, outcome] of Object.entries(ratings)) {
    const key = Number(verse);
    next[key] = applyReview(next[key] ?? newVerseState(), outcome, now);
  }
  return next;
}
