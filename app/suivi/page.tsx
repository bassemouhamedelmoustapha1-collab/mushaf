import { redirect } from "next/navigation";
import { AppShell } from "../../components/app/AppShell";
import { CalendarGrid, StatCard, WeeklyBars } from "../../components/dashboard/widgets";
import { ActivityForm } from "../../components/tracking/ActivityForm";
import { Reveal } from "../../components/motion/Reveal";
import {
  type DailyActivity,
  addDays,
  currentStreak,
  longestStreak,
  monthGrid,
  sumWithin,
  toIsoDay,
  weeklyMinutes,
} from "../../lib/tracking/stats";
import { createClient } from "../../lib/supabase/server";

// Depends on the signed-in user: never prerendered.
export const dynamic = "force-dynamic";

const MONTH_RE = /^(\d{4})-(\d{2})$/;

/** Parses "YYYY-MM" from the query string, falling back to the current month. */
function parseMonth(value: string | undefined, fallback: { year: number; month: number }) {
  const m = value?.match(MONTH_RE);
  if (!m) return fallback;
  const year = Number(m[1]);
  const month = Number(m[2]);
  if (month < 1 || month > 12 || year < 2000 || year > 2100) return fallback;
  return { year, month };
}

function monthLabel(year: number, month: number): string {
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
}

function shiftMonth(year: number, month: number, delta: number) {
  const d = new Date(Date.UTC(year, month - 1 + delta, 1));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
}

const pad = (n: number) => String(n).padStart(2, "0");

export default async function SuiviPage({ searchParams }: { searchParams: Promise<{ mois?: string }> }) {
  const { mois } = await searchParams;
  const now = new Date();
  const today = toIsoDay(now);
  const current = { year: now.getUTCFullYear(), month: now.getUTCMonth() + 1 };
  const { year, month } = parseMonth(mois, current);

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/connexion");

  const { data } = await supabase
    .from("daily_activity")
    .select("activity_date, minutes, verses_learned, verses_revised")
    .eq("user_id", auth.user.id)
    .order("activity_date", { ascending: false });
  const activity = (data ?? []) as DailyActivity[];

  const activeDays = new Set(activity.filter((r) => r.minutes > 0 || r.verses_learned > 0 || r.verses_revised > 0).map((r) => r.activity_date));
  const monthStart = `${year}-${pad(month)}-01`;
  const monthEnd = toIsoDay(new Date(Date.UTC(year, month, 0)));
  const totals = sumWithin(activity, monthStart, monthEnd);

  const prev = shiftMonth(year, month, -1);
  const next = shiftMonth(year, month, 1);
  const isCurrentMonth = year === current.year && month === current.month;
  const recent = activity.filter((r) => r.activity_date >= addDays(today, -29)).slice(0, 30);

  return (
    <AppShell active="/suivi">
      <main className="mx-auto max-w-6xl px-6 py-12">
        <Reveal>
          <h1 className="text-3xl font-semibold tracking-tight text-[color:var(--brand-strong)] md:text-4xl">Suivi</h1>
          <p className="mt-3 max-w-xl text-[color:var(--fg-muted)]">
            Votre régularité, sans pression. Un jour manqué ne remet jamais votre progression à zéro.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-4">
          <StatCard label="Série actuelle" value={`${currentStreak(activeDays, today)} j`} />
          <StatCard label="Meilleure série" value={`${longestStreak(activeDays)} j`} />
          <StatCard label="Minutes ce mois" value={`${totals.minutes}`} hint={`${totals.activeDays} jour(s) d'étude`} />
          <StatCard label="Versets ce mois" value={`${totals.learned + totals.revised}`} hint={`${totals.learned} appris · ${totals.revised} révisés`} />
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1fr]">
          <Reveal className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8">
            <div className="flex items-center justify-between">
              <a href={`/suivi?mois=${prev.year}-${pad(prev.month)}`} className="text-sm text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]">
                ← Mois précédent
              </a>
              <h2 className="text-lg font-semibold capitalize">{monthLabel(year, month)}</h2>
              {isCurrentMonth ? (
                <span className="text-sm text-[color:var(--fg-muted)]">Mois en cours</span>
              ) : (
                <a href={`/suivi?mois=${next.year}-${pad(next.month)}`} className="text-sm text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]">
                  Mois suivant →
                </a>
              )}
            </div>
            <div className="mt-8 max-w-sm">
              <CalendarGrid weeks={monthGrid(year, month)} activeDays={activeDays} today={today} />
            </div>
          </Reveal>

          <Reveal delay={0.1} className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8">
            <h2 className="text-lg font-semibold">Évolution hebdomadaire</h2>
            <p className="mt-1 text-sm text-[color:var(--fg-muted)]">Minutes par semaine, sur 8 semaines.</p>
            <div className="mt-8">
              <WeeklyBars data={weeklyMinutes(activity, today, 8)} />
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-6 rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8">
          <h2 className="text-lg font-semibold">Ajouter une séance</h2>
          <p className="mt-1 mb-8 text-sm text-[color:var(--fg-muted)]">
            Une séance ajoutée à un jour déjà saisi s'ajoute à la valeur existante.
          </p>
          <ActivityForm today={today} />
        </Reveal>

        <Reveal className="mt-6 rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8">
          <h2 className="text-lg font-semibold">Historique des 30 derniers jours</h2>
          {recent.length === 0 ? (
            <p className="mt-4 text-sm text-[color:var(--fg-muted)]">Aucune séance enregistrée sur cette période.</p>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-start text-[color:var(--fg-muted)]">
                  <tr>
                    <th scope="col" className="py-2 text-start font-medium">Date</th>
                    <th scope="col" className="py-2 text-end font-medium">Minutes</th>
                    <th scope="col" className="py-2 text-end font-medium">Appris</th>
                    <th scope="col" className="py-2 text-end font-medium">Révisés</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((r) => (
                    <tr key={r.activity_date} className="border-t border-[color:var(--border)]">
                      <td className="py-3">{r.activity_date}</td>
                      <td className="py-3 text-end">{r.minutes}</td>
                      <td className="py-3 text-end">{r.verses_learned}</td>
                      <td className="py-3 text-end">{r.verses_revised}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Reveal>
      </main>
    </AppShell>
  );
}
