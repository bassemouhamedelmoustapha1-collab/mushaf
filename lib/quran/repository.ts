/**
 * Access to the Quran reference data (surahs, verses, pages, juz, hizb).
 *
 * The UI depends only on the QuranRepository interface. Until a verified text
 * and metadata source is imported, the repository reports "not_imported" and the
 * UI shows an honest empty state. No verse text is ever produced here.
 */

export const SURAH_COUNT = 114;
export const PAGE_COUNT = 604;
export const JUZ_COUNT = 30;
export const HIZB_COUNT = 60;

export type RevelationType = "meccan" | "medinan";

export interface SurahMeta {
  number: number;
  nameArabic: string;
  nameLatin: string;
  verseCount: number;
  revelationType: RevelationType;
  firstPage: number;
}

export interface VerseRef {
  surah: number;
  verse: number;
}

/** Reference data availability, shown to the user as-is. */
export type DataStatus =
  | { state: "not_imported"; reason: string }
  | { state: "ready"; surahCount: number; verseCount: number };

export interface QuranRepository {
  status(): Promise<DataStatus>;
  listSurahs(): Promise<SurahMeta[]>;
  getSurah(number: number): Promise<SurahMeta | null>;
}

/** Repository used until a verified source is imported. Returns no data, never invents any. */
export const notImportedRepository: QuranRepository = {
  async status() {
    return {
      state: "not_imported",
      reason: "Le texte et les métadonnées du Mushaf ne sont pas encore importés depuis une source vérifiée.",
    };
  },
  async listSurahs() {
    return [];
  },
  async getSurah() {
    return null;
  },
};

/** Validates a surah number from a URL segment. */
export function parseSurahParam(value: string): number | null {
  if (!/^\d{1,3}$/.test(value)) return null;
  const n = Number(value);
  return n >= 1 && n <= SURAH_COUNT ? n : null;
}

/** Validates a page, juz or hizb number. */
export function parseRange(value: string, max: number): number | null {
  if (!/^\d{1,3}$/.test(value)) return null;
  const n = Number(value);
  return n >= 1 && n <= max ? n : null;
}

/** Placeholder list of surah numbers used to lay out the index before data exists. */
export function surahNumbers(): number[] {
  return Array.from({ length: SURAH_COUNT }, (_, i) => i + 1);
}
