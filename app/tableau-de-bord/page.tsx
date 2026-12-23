import { redirect } from "next/navigation";
import { AppShell } from "../../components/app/AppShell";
import { CalendarGrid, GoalRing, StatCard, WeeklyBars } from "../../components/dashboard/widgets";
import { Reveal } from "../../components/motion/Reveal";
import {
  type DailyActivity,
  currentStreak,
  goalProgress,
  monthGrid,
  recommendations,
  sumWithin,
  toIsoDay,
  weeklyMinutes,
} from "../../lib/tracking/stats";
import { createClient } from "../../lib/supabase/server";

// Depends on the signed-in user: never prerendered.
export const dynamic = "force-dynamic";

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

export default async function TableauDeBordPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/connexion");
  const userId = auth.user.id;

  const now = new Date();
  const today = toIsoDay(now);
  const [year, month] = [now.getUTCFullYear(), now.getUTCMonth() + 1];
  const nowIso = now.toISOString();

  const [profileRes, activityRes, masteredRes, dueRes, nextRes, lastRes] = await Promise.all([
    supabase.from("user_profiles").select("display_name, daily_verses_goal, daily_minutes").eq("user_id", userId).maybeSingle(),
    supabase
      .from("daily_activity")
      .select("activity_date, minutes, verses_learned, verses_revised")
      .eq("user_id", userId)
      .order("activity_date", { ascending: false }),
    supabase.from("memorization_progress").select("*", { count: "exact", head: true }).eq("user_id", userId).eq("level", "mastered"),
    supabase
      .from("memorization_progress")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId)
      .lte("next_review_at", nowIso),
    supabase
      .from("memorization_progress")
      .select("surah_number, verse_number, next_review_at")
      .eq("user_id", userId)
      .gt("next_review_at", nowIso)
      .order("next_review_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("verse_reviews")
      .select("surah_number, verse_number, reviewed_at")
      .eq("user_id", userId)
      .order("reviewed_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const profile = profileRes.data;
  const activity = (activityRes.data ?? []) as DailyActivity[];
  const activeDays = new Set(activity.filter((r) => r.minutes > 0 || r.verses_learned > 0 || r.verses_revised > 0).map((r) => r.activity_date));
  const streak = currentStreak(activeDays, today);

  const todayRow = activity.find((r) => r.activity_date === today);
  const versesToday = todayRow?.verses_learned ?? 0;
  const goal = profile?.daily_verses_goal ?? 0;
  const progress = goalProgress(versesToday, goal);

  const totalMinutes = activity.reduce((sum, r) => sum + r.minutes, 0);
  const monthStart = `${year}-${String(month).padStart(2, "0")}-01`;
  const monthEnd = toIsoDay(new Date(Date.UTC(year, month, 0)));
  const thisMonth = sumWithin(activity, monthStart, monthEnd);

  const dueRevisions = dueRes.count ?? 0;
  const mastered = masteredRes.count ?? 0;
  const next = nextRes.data as { surah_number: number; verse_number: number; next_review_at: string } | null;
  const last = lastRes.data as { surah_number: number; verse_number: number; reviewed_at: string } | null;

  const tips = recommendations({ versesToday, goal, dueRevisions, streak, activeToday: activeDays.has(today) });
  const name = profile?.display_name?.trim();

  return (
    <AppShell active="/tableau-de-bord">
      <main className="mx-auto max-w-6xl px-6 py-12">
        <Reveal>
          <p className="text-sm text-[color:var(--fg-muted)]">{formatDate(today)}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[color:var(--brand-strong)] md:text-4xl">
            {name ? `Bonjour, ${name}.` : "Bonjour."}
          </h1>
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8">
            <div className="flex flex-col items-center gap-8 md:flex-row md:justify-between">
              <GoalRing
                progress={progress}
                label={goal > 0 ? `${versesToday} / ${goal} versets` : "Aucun objectif"}
              />
              <div className="text-center md:text-start">
                <p className="text-sm text-[color:var(--fg-muted)]">Objectif du jour</p>
                <p className="mt-2 text-lg">
                  {goal > 0
                    ? versesToday >= goal
                      ? "Objectif atteint. Merci pour votre régularité."
                      : `${goal - versesToday} verset(s) restant(s) aujourd'hui.`
                    : "Définissez un objectif dans votre parcours pour suivre votre progression."}
                </p>
                <a
                  href="/memorisation"
                  aria-disabled="true"
                  className="mt-8 inline-block cursor-not-allowed rounded-full bg-[color:var(--brand)] px-7 py-3.5 font-medium text-[color:var(--bg)] opacity-60"
                >
                  Continuer ma mémorisation
                </a>
                <p className="mt-3 text-xs text-[color:var(--fg-muted)]">Disponible avec le centre de mémorisation.</p>
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 gap-4">
            <Reveal delay={0.05}>
              <StatCard label="Série" value={`${streak} j`} hint={streak > 0 ? "Jours consécutifs" : "Une séance relance la série"} />
            </Reveal>
            <Reveal delay={0.1}>
              <StatCard label="Temps ce mois" value={`${thisMonth.minutes} min`} hint={`Total : ${totalMinutes} min`} />
            </Reveal>
            <Reveal delay={0.15}>
              <StatCard label="Versets maîtrisés" value={mastered} hint="Validés sur plusieurs réussites" />
            </Reveal>
            <Reveal delay={0.2}>
              <StatCard
                label="À réviser"
                value={dueRevisions}
                hint={next ? `Prochaine : ${formatDate(next.next_review_at.slice(0, 10))}` : "Aucune révision programmée"}
              />
            </Reveal>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
          <Reveal className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8">
            <h2 className="text-lg font-semibold">Ce mois-ci</h2>
            <div className="mt-6 max-w-sm">
              <CalendarGrid weeks={monthGrid(year, month)} activeDays={activeDays} today={today} />
            </div>
          </Reveal>

          <Reveal delay={0.1} className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8">
            <h2 className="text-lg font-semibold">Dernière sourate étudiée</h2>
            <p className="mt-3 text-[color:var(--fg)]">
              {last ? `Sourate ${last.surah_number}, verset ${last.verse_number}` : "Pas encore de séance enregistrée."}
            </p>

            <h2 className="mt-10 text-lg font-semibold">Recommandations</h2>
            {tips.length > 0 ? (
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[color:var(--fg-muted)]">
                {tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-[color:var(--fg-muted)]">Rien d'urgent aujourd'hui.</p>
            )}
            <p className="mt-6 text-xs text-[color:var(--fg-muted)]">
              Ces conseils viennent de règles simples sur vos données. Le professeur IA viendra les enrichir.
            </p>
          </Reveal>
        </div>

        <Reveal className="mt-6 rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8">
          <h2 className="text-lg font-semibold">Régularité sur 8 semaines</h2>
          <p className="mt-1 text-sm text-[color:var(--fg-muted)]">Minutes d'étude par semaine.</p>
          <div className="mt-8">
            <WeeklyBars data={weeklyMinutes(activity, today, 8)} />
          </div>
        </Reveal>
      </main>
    </AppShell>
  );
}
