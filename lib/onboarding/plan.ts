/**
 * Personalized starting plan, generated from onboarding answers.
 * Pure function: no I/O, deterministic, unit-tested.
 *
 * The plan only chooses where to start and how much to do per day.
 * It never claims a verse is memorized: that is decided by the SRS (lib/srs).
 */

export const READING_LEVELS = ["none", "letters", "syllables", "fluent"] as const;
export const MEMORIZATION_LEVELS = ["none", "short_surahs", "juz30", "partial", "advanced"] as const;
export const TAJWID_LEVELS = ["none", "basic", "intermediate", "advanced"] as const;
export const LANGUAGES = ["fr", "en", "ar"] as const;

export type ReadingLevel = (typeof READING_LEVELS)[number];
export type MemorizationLevel = (typeof MEMORIZATION_LEVELS)[number];
export type TajwidLevel = (typeof TAJWID_LEVELS)[number];
export type Language = (typeof LANGUAGES)[number];

export type OnboardingAnswers = {
  arabicReading: ReadingLevel;
  memorization: MemorizationLevel;
  tajwid: TajwidLevel;
  language: Language;
  dailyMinutes: number;
  dailyVersesGoal: number | null;
};

export type StartingPoint = "alphabet" | "reading" | "memorization";

export interface LearningPlan {
  startingPoint: StartingPoint;
  /** Surah where memorization starts, or null when it must be determined by a placement check. */
  startSurah: number | null;
  dailyMinutes: number;
  dailyVersesGoal: number;
  /** Modules in order, from first to last. */
  modules: string[];
  /** Human-readable notes to show the user (rhythm warnings, placement needed). */
  notes: string[];
}

export const MIN_DAILY_MINUTES = 5;
export const MAX_DAILY_MINUTES = 480;
export const MIN_VERSES_GOAL = 1;
export const MAX_VERSES_GOAL = 300;

/** Rough rule of thumb: about 4 minutes of focused work per new verse. */
const MINUTES_PER_VERSE = 4;

export class OnboardingValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OnboardingValidationError";
  }
}

function isOneOf<T extends readonly string[]>(values: T, value: unknown): value is T[number] {
  return typeof value === "string" && (values as readonly string[]).includes(value);
}

/** Validates raw form values. Throws OnboardingValidationError on the first problem. */
export function parseAnswers(raw: Record<string, unknown>): OnboardingAnswers {
  if (!isOneOf(READING_LEVELS, raw.arabicReading)) throw new OnboardingValidationError("Niveau de lecture invalide.");
  if (!isOneOf(MEMORIZATION_LEVELS, raw.memorization)) throw new OnboardingValidationError("Niveau de mémorisation invalide.");
  if (!isOneOf(TAJWID_LEVELS, raw.tajwid)) throw new OnboardingValidationError("Niveau de Tajwid invalide.");
  if (!isOneOf(LANGUAGES, raw.language)) throw new OnboardingValidationError("Langue invalide.");

  const minutes = Number(raw.dailyMinutes);
  if (!Number.isInteger(minutes) || minutes < MIN_DAILY_MINUTES || minutes > MAX_DAILY_MINUTES) {
    throw new OnboardingValidationError(`Le temps quotidien doit être entre ${MIN_DAILY_MINUTES} et ${MAX_DAILY_MINUTES} minutes.`);
  }

  let versesGoal: number | null = null;
  if (raw.dailyVersesGoal !== undefined && raw.dailyVersesGoal !== null && raw.dailyVersesGoal !== "") {
    const goal = Number(raw.dailyVersesGoal);
    if (!Number.isInteger(goal) || goal < MIN_VERSES_GOAL || goal > MAX_VERSES_GOAL) {
      throw new OnboardingValidationError(`L'objectif quotidien doit être entre ${MIN_VERSES_GOAL} et ${MAX_VERSES_GOAL} versets.`);
    }
    versesGoal = goal;
  }

  return {
    arabicReading: raw.arabicReading,
    memorization: raw.memorization,
    tajwid: raw.tajwid,
    language: raw.language,
    dailyMinutes: minutes,
    dailyVersesGoal: versesGoal,
  };
}

function startingPointFor(reading: ReadingLevel): StartingPoint {
  if (reading === "none" || reading === "letters") return "alphabet";
  if (reading === "syllables") return "reading";
  return "memorization";
}

function startSurahFor(memorization: MemorizationLevel): number | null {
  // Beginners start from the short surahs at the end of the Mushaf (An-Nas = 114).
  if (memorization === "none" || memorization === "short_surahs") return 114;
  // Juz 30 is the 30th part; its first surah is An-Naba' (78).
  if (memorization === "juz30") return 78;
  // Partial or advanced memorization needs a placement check, we do not guess.
  return null;
}

export function generatePlan(answers: OnboardingAnswers): LearningPlan {
  const startingPoint = startingPointFor(answers.arabicReading);
  const startSurah = startSurahFor(answers.memorization);

  const estimatedVerses = Math.max(MIN_VERSES_GOAL, Math.floor(answers.dailyMinutes / MINUTES_PER_VERSE));
  const dailyVersesGoal = answers.dailyVersesGoal ?? Math.min(estimatedVerses, MAX_VERSES_GOAL);

  const modules: string[] = [];
  if (startingPoint === "alphabet") modules.push("Alphabet arabe");
  if (startingPoint !== "memorization") modules.push("Lecture du Mushaf");
  if (answers.tajwid === "none" || answers.tajwid === "basic") modules.push("Bases du Tajwid");
  modules.push("Mémorisation (Hifz)", "Révisions");

  const notes: string[] = [];
  if (startSurah === null) {
    notes.push("Un test de placement déterminera la sourate de départ.");
  }
  if (dailyVersesGoal > estimatedVerses + 5) {
    notes.push(
      `Votre objectif de ${dailyVersesGoal} versets par jour est ambitieux pour ${answers.dailyMinutes} minutes. Les révisions risquent de s'accumuler.`,
    );
  }

  return {
    startingPoint,
    startSurah,
    dailyMinutes: answers.dailyMinutes,
    dailyVersesGoal,
    modules,
    notes,
  };
}
