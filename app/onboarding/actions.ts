"use server";

import { redirect } from "next/navigation";
import { OnboardingValidationError, generatePlan, parseAnswers } from "../../lib/onboarding/plan";
import { createClient } from "../../lib/supabase/server";

export interface OnboardingState {
  error?: string;
}

/**
 * Validates the onboarding answers, stores the profile and preferences,
 * and sets the active daily goal. The user is then sent to the dashboard.
 */
export async function saveOnboarding(_prev: OnboardingState, formData: FormData): Promise<OnboardingState> {
  const raw: Record<string, unknown> = Object.fromEntries(formData.entries());

  let answers;
  try {
    answers = parseAnswers(raw);
  } catch (err) {
    if (err instanceof OnboardingValidationError) return { error: err.message };
    throw err;
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return { error: "Le service n'est pas configuré pour le moment." };
  }

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/connexion");
  const userId = auth.user.id;

  const plan = generatePlan(answers);
  const now = new Date().toISOString();

  const { error: profileError } = await supabase.from("user_profiles").upsert(
    {
      user_id: userId,
      arabic_reading_level: answers.arabicReading,
      memorization_level: answers.memorization,
      tajwid_knowledge: answers.tajwid,
      daily_minutes: answers.dailyMinutes,
      daily_verses_goal: plan.dailyVersesGoal,
      updated_at: now,
    },
    { onConflict: "user_id" },
  );
  if (profileError) return { error: "Enregistrement impossible. Réessayez dans un instant." };

  const { error: prefError } = await supabase.from("user_preferences").upsert(
    { user_id: userId, language: answers.language },
    { onConflict: "user_id" },
  );
  if (prefError) return { error: "Enregistrement impossible. Réessayez dans un instant." };

  // Keep a single active daily goal per user.
  const { error: deactivateError } = await supabase
    .from("learning_goals")
    .update({ active: false })
    .eq("user_id", userId)
    .eq("kind", "daily_verses")
    .eq("active", true);
  if (deactivateError) return { error: "Enregistrement impossible. Réessayez dans un instant." };

  const { error: goalError } = await supabase.from("learning_goals").insert({
    user_id: userId,
    kind: "daily_verses",
    target_value: plan.dailyVersesGoal,
    active: true,
  });
  if (goalError) return { error: "Enregistrement impossible. Réessayez dans un instant." };

  redirect("/tableau-de-bord");
}
