import { createClient } from "../supabase/server";
import type { DataStatus, RevelationType, SurahMeta } from "./repository";

/**
 * Reads the imported Quran reference tables (verified Tanzil text and metadata).
 * Server-side only. Any failure is reported as "not imported", never as fake data.
 */

export interface VerseText {
  number: number;
  text: string;
  juz: number;
  hizb: number;
  page: number;
}

const NOT_IMPORTED = {
  state: "not_imported" as const,
  reason: "Le texte du Mushaf n'a pas encore été chargé depuis la source vérifiée.",
};

export async function getReferenceStatus(): Promise<DataStatus> {
  try {
    const supabase = await createClient();
    const [surahs, verses] = await Promise.all([
      supabase.from("surahs").select("number", { count: "exact", head: true }),
      supabase.from("verses").select("surah_number", { count: "exact", head: true }),
    ]);
    if (surahs.error || verses.error) return NOT_IMPORTED;
    if (!surahs.count || !verses.count) return NOT_IMPORTED;
    return { state: "ready", surahCount: surahs.count, verseCount: verses.count };
  } catch {
    return NOT_IMPORTED;
  }
}

export async function listSurahs(): Promise<SurahMeta[]> {
  const supabase = await createClient();
  const [{ data: surahs, error }, { data: firsts }] = await Promise.all([
    supabase
      .from("surahs")
      .select("number, name_arabic, name_latin, verse_count, revelation_type")
      .order("number"),
    // The first verse of each surah gives its first page.
    supabase.from("verses").select("surah_number, page").eq("number", 1),
  ]);
  if (error || !surahs) return [];

  const firstPage = new Map<number, number>();
  for (const row of (firsts ?? []) as { surah_number: number; page: number }[]) {
    firstPage.set(row.surah_number, row.page);
  }
  return surahs.map((s) => toMeta(s, firstPage.get(s.number) ?? 1));
}

export async function getSurah(number: number): Promise<SurahMeta | null> {
  const supabase = await createClient();
  const [{ data: surah }, { data: first }] = await Promise.all([
    supabase
      .from("surahs")
      .select("number, name_arabic, name_latin, verse_count, revelation_type")
      .eq("number", number)
      .maybeSingle(),
    supabase.from("verses").select("page").eq("surah_number", number).eq("number", 1).maybeSingle(),
  ]);
  if (!surah) return null;
  return toMeta(surah, first?.page ?? 1);
}

export async function getSurahVerses(number: number): Promise<VerseText[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("verses")
    .select("number, text_uthmani, juz, hizb, page")
    .eq("surah_number", number)
    .order("number");
  if (error || !data) return [];
  return data.map((v) => ({
    number: v.number,
    text: v.text_uthmani,
    juz: v.juz,
    hizb: v.hizb,
    page: v.page,
  }));
}

export type UnitKind = "page" | "juz" | "hizb";

export interface UnitVerse extends VerseText {
  surah: number;
  surahName: string;
}

/** All verses of one page, juz or hizb, in Mushaf order, with their surah name. */
export async function getUnitVerses(kind: UnitKind, n: number): Promise<UnitVerse[]> {
  const supabase = await createClient();
  const [{ data: verses, error }, { data: surahs }] = await Promise.all([
    supabase
      .from("verses")
      .select("surah_number, number, text_uthmani, juz, hizb, page")
      .eq(kind, n)
      .order("surah_number")
      .order("number"),
    supabase.from("surahs").select("number, name_latin"),
  ]);
  if (error || !verses) return [];

  const names = new Map<number, string>();
  for (const s of (surahs ?? []) as { number: number; name_latin: string }[]) {
    names.set(s.number, s.name_latin);
  }
  return verses.map((v) => ({
    surah: v.surah_number,
    surahName: names.get(v.surah_number) ?? "",
    number: v.number,
    text: v.text_uthmani,
    juz: v.juz,
    hizb: v.hizb,
    page: v.page,
  }));
}

interface SurahRow {
  number: number;
  name_arabic: string;
  name_latin: string;
  verse_count: number;
  revelation_type: string;
}

function toMeta(s: SurahRow, firstPage: number): SurahMeta {
  return {
    number: s.number,
    nameArabic: s.name_arabic,
    nameLatin: s.name_latin,
    verseCount: s.verse_count,
    revelationType: (s.revelation_type === "meccan" ? "meccan" : "medinan") as RevelationType,
    firstPage,
  };
}
