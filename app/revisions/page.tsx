import { AppShell } from "../../components/app/AppShell";
import { ReviewSession } from "../../components/revisions/ReviewSession";
import { Reveal } from "../../components/motion/Reveal";
import { WeeklyBars } from "../../components/dashboard/widgets";
import { emptyReviewRepository } from "../../lib/revisions/repository";
import { buildQueue, upcoming } from "../../lib/revisions/queue";

// Depends on the signed-in user's progress: never prerendered.
export const dynamic = "force-dynamic";

const WEEKDAYS = ["Auj.", "Dem.", "J+2", "J+3", "J+4", "J+5", "J+6"];

export default async function RevisionsPage() {
  const now = new Date();
  const items = await emptyReviewRepository.listItems();
  const due = buildQueue(items, now);
  const plan = upcoming(items, now, 7);

  return (
    <AppShell active="/revisions">
      <main className="mx-auto max-w-5xl px-6 py-12">
        <Reveal>
          <h1 className="text-3xl font-semibold tracking-tight text-[color:var(--brand-strong)] md:text-4xl">Révisions</h1>
          <p className="mt-3 max-w-xl text-[color:var(--fg-muted)]">
            Les versets reviennent au moment où votre mémoire en a besoin : les plus fragiles d'abord.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-[1fr_1fr]">
          <Reveal className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8">
            <p className="text-sm text-[color:var(--fg-muted)]">À réviser maintenant</p>
            <p className="mt-2 text-4xl font-semibold text-[color:var(--brand-strong)]">{due.length}</p>
            <p className="mt-2 text-xs text-[color:var(--fg-muted)]">
              {items.length === 0
                ? "Aucune mémorisation enregistrée pour le moment."
                : "Triées par urgence."}
            </p>
          </Reveal>
          <Reveal delay={0.1} className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8">
            <p className="text-sm text-[color:var(--fg-muted)]">Prochains 7 jours</p>
            <div className="mt-6">
              <WeeklyBars data={plan.map((b) => ({ weekStart: WEEKDAYS[b.offset] ?? "", minutes: b.count }))} />
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-6 rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8">
          <h2 className="text-lg font-semibold">Session de révision</h2>
          <div className="mt-8">
            <ReviewSession items={due.map(({ surah, verse, state }) => ({ surah, verse, state }))} />
          </div>
        </Reveal>

        <p className="mt-6 text-xs text-[color:var(--fg-muted)]">
          Un verset oublié revient le lendemain. Un verset réussi sans aide s'espace davantage, et seules plusieurs réussites espacées le font passer à « Maîtrisé ».
        </p>
      </main>
    </AppShell>
  );
}
