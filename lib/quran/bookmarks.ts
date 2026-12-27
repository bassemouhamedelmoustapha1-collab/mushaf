import { createClient } from "../supabase/server";

/**
 * The signed-in user's bookmarks. Visitors get an empty list, never someone
 * else's data: the table's RLS policies only return the user's own rows.
 */
export interface Bookmark {
  surah: number;
  verse: number;
  surahName: string;
}

export interface MyBookmarks {
  signedIn: boolean;
  items: Bookmark[];
}

export function bookmarkKey(surah: number, verse: number): string {
  return `${surah}:${verse}`;
}

export async function getMyBookmarks(): Promise<MyBookmarks> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { signedIn: false, items: [] };

  const { data } = await supabase
    .from("bookmarks")
    .select("surah_number, verse_number, surahs(name_latin)")
    .order("surah_number")
    .order("verse_number");

  const rows = (data ?? []) as unknown as Array<{
    surah_number: number;
    verse_number: number;
    surahs: { name_latin: string } | null;
  }>;
  return {
    signedIn: true,
    items: rows.map((r) => ({
      surah: r.surah_number,
      verse: r.verse_number,
      surahName: r.surahs?.name_latin ?? "",
    })),
  };
}
