"use server";

import { redirect } from "next/navigation";
import { addDays, isIsoDay, toIsoDay } from "../../lib/tracking/stats";
import { createClient } from "../../lib/supabase/server";

export interface ActivityState {
  error?: string;
  saved?: boolean;
}

const MAX_MINUTES_PER_ENTRY = 480;
const MAX_VERSES_PER_ENTRY = 300;
const BACKFILL_DAYS = 366;

function intField(formData: FormData, name: string, max: number): number | null {
  const raw = formData.get(name);
  if (raw === null || raw === "") return 0;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0 || n > max) return null;
  return n;
}

/**
 * Adds a study session to the given day. Sessions on the same day are summed,
 * so the user can log several sessions without losing earlier ones.
 */
export async function recordActivity(_prev: ActivityState, formData: FormData): Promise<ActivityState> {
  const date = String(formData.get("date") ?? "");
  const minutes = intField(formData, "minutes", MAX_MINUTES_PER_ENTRY);
  const learned = intField(formData, "verses_learned", MAX_VERSES_PER_ENTRY);
  const revised = intField(formData, "verses_revised", MAX_VERSES_PER_ENTRY);

  if (!isIsoDay(date)) return { error: "Date invalide." };
  const today = toIsoDay(new Date());
  if (date > today) return { error: "Impossible d'enregistrer une séance dans le futur." };
  if (date < addDays(today, -BACKFILL_DAYS)) return { error: "Date trop ancienne." };
  if (minutes === null) return { error: `Les minutes doivent être entre 0 et ${MAX_MINUTES_PER_ENTRY}.` };
  if (learned === null || revised === null) return { error: `Les versets doivent être entre 0 et ${MAX_VERSES_PER_ENTRY}.` };
  if (minutes + learned + revised === 0) return { error: "Indiquez au moins une valeur." };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/connexion");
  const userId = auth.user.id;

  const { data: existing, error: readError } = await supabase
    .from("daily_activity")
    .select("minutes, verses_learned, verses_revised")
    .eq("user_id", userId)
    .eq("activity_date", date)
    .maybeSingle();
  if (readError) return { error: "Enregistrement impossible. Réessayez dans un instant." };

  const { error: writeError } = await supabase.from("daily_activity").upsert(
    {
      user_id: userId,
      activity_date: date,
      minutes: Math.min(MAX_MINUTES_PER_ENTRY * 4, (existing?.minutes ?? 0) + minutes),
      verses_learned: Math.min(MAX_VERSES_PER_ENTRY * 4, (existing?.verses_learned ?? 0) + learned),
      verses_revised: Math.min(MAX_VERSES_PER_ENTRY * 4, (existing?.verses_revised ?? 0) + revised),
    },
    { onConflict: "user_id,activity_date" },
  );
  if (writeError) return { error: "Enregistrement impossible. Réessayez dans un instant." };

  return { saved: true };
}
