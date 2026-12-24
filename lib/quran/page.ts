import { PAGE_COUNT } from "./repository";
import { createClient } from "../supabase/server";

export interface PageVerse {
  surah: number;
  verse: number;
  text: string;
  surahName: string;
}

/** A page number from 1 to 604, chosen at random. */
export function randomPageNumber(random: () => number = Math.random): number {
  return Math.floor(random() * PAGE_COUNT) + 1;
}

/** Verses of one Mushaf page, read from the imported reference table. */
export async function getPageVerses(page: number): Promise<PageVerse[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("verses")
    .select("surah_number, number, text_uthmani, surahs(name_latin)")
    .eq("page", page)
    .order("surah_number")
    .order("number");

  if (error) throw new Error("Impossible de lire cette page du Coran.");

  const rows = (data ?? []) as unknown as Array<{
    surah_number: number;
    number: number;
    text_uthmani: string;
    surahs: { name_latin: string } | null;
  }>;

  return rows.map((row) => ({
    surah: row.surah_number,
    verse: row.number,
    text: row.text_uthmani,
    surahName: row.surahs?.name_latin ?? "",
  }));
}
