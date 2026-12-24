"use server";

import { revalidatePath } from "next/cache";
import { compareRecitation } from "../../../lib/quran/compare";
import { getPageVerses } from "../../../lib/quran/page";
import { createClient } from "../../../lib/supabase/server";

export type SaveResult = { ok: true } | { ok: false; message: string };

const MAX_TRANSCRIPT_CHARS = 20000;

/**
 * Saves the result of a reading test. The client sends only the page and the
 * transcript: the counts are recomputed here from the stored Quran text, so
 * the saved result cannot be set by the browser.
 */
export async function saveRecitationTest(page: number, transcript: string): Promise<SaveResult> {
  if (!Number.isInteger(page) || page < 1 || page > 604) {
    return { ok: false, message: "Page invalide." };
  }
  if (transcript.length === 0 || transcript.length > MAX_TRANSCRIPT_CHARS) {
    return { ok: false, message: "Transcription vide ou trop longue." };
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    return { ok: false, message: "Connectez-vous pour enregistrer ce résultat." };
  }

  const verses = await getPageVerses(page);
  if (verses.length === 0) {
    return { ok: false, message: "Le texte de cette page n'est pas disponible." };
  }

  const comparison = compareRecitation(verses, transcript);
  const perVerse = new Map<number, number>();
  for (const check of comparison.checks) {
    if (!check.found) perVerse.set(check.verseIndex, (perVerse.get(check.verseIndex) ?? 0) + 1);
  }
  const versesToReview = [...perVerse.entries()].map(([index, missing]) => {
    const verse = verses[index];
    return { surah: verse?.surah ?? 0, verse: verse?.verse ?? 0, missing };
  });

  const { error } = await supabase.from("recitation_tests").insert({
    user_id: auth.user.id,
    page,
    words_total: comparison.checks.length,
    words_found: comparison.found,
    verses_to_review: versesToReview,
    transcript,
  });
  if (error) {
    return { ok: false, message: "Le résultat n'a pas pu être enregistré. Réessayez." };
  }

  revalidatePath("/memorisation/test");
  return { ok: true };
}
