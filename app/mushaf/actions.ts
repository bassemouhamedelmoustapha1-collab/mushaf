"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "../../lib/supabase/server";

export type BookmarkResult = { ok: true; marked: boolean } | { ok: false; message: string };

/** Adds the bookmark if it is absent, removes it if present. Signed-in users only. */
export async function toggleBookmark(surah: number, verse: number): Promise<BookmarkResult> {
  if (!Number.isInteger(surah) || surah < 1 || surah > 114) return { ok: false, message: "Sourate invalide." };
  if (!Number.isInteger(verse) || verse < 1 || verse > 286) return { ok: false, message: "Verset invalide." };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, message: "Connectez-vous pour ajouter un marque-page." };

  const { data: existing, error: readError } = await supabase
    .from("bookmarks")
    .select("id")
    .eq("surah_number", surah)
    .eq("verse_number", verse)
    .maybeSingle();
  if (readError) return { ok: false, message: "Le marque-page n'a pas pu être lu. Réessayez." };

  if (existing) {
    const { error } = await supabase.from("bookmarks").delete().eq("id", existing.id);
    if (error) return { ok: false, message: "Le marque-page n'a pas pu être retiré. Réessayez." };
    revalidatePath("/mushaf");
    return { ok: true, marked: false };
  }

  const { error } = await supabase
    .from("bookmarks")
    .insert({ user_id: auth.user.id, surah_number: surah, verse_number: verse });
  if (error) return { ok: false, message: "Le marque-page n'a pas pu être ajouté. Réessayez." };
  revalidatePath("/mushaf");
  return { ok: true, marked: true };
}
