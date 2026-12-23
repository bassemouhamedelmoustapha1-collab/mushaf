"use client";

import { useMemo, useState } from "react";
import { buildQueue, type ReviewItem } from "../../lib/revisions/queue";
import { applyReview, type Outcome, type VerseSrsState } from "../../lib/srs/srs";

const OUTCOMES: { id: Outcome; label: string }[] = [
  { id: "unaided", label: "Sans aide" },
  { id: "assisted", label: "Avec aide" },
  { id: "failed", label: "Oublié" },
];

/**
 * Walks through the due verses, most urgent first. Each rating updates the
 * verse's SRS state with applyReview. Updates stay in memory until persistence
 * is connected.
 */
export function ReviewSession({ items }: { items: ReviewItem[] }) {
  // Computed once when the session opens, so the order does not shift while reviewing.
  const queue = useMemo(() => buildQueue(items, new Date()), [items]);
  const [index, setIndex] = useState(0);
  const [states, setStates] = useState<Record<string, VerseSrsState>>({});
  const [counts, setCounts] = useState<Record<Outcome, number>>({ unaided: 0, assisted: 0, failed: 0 });

  if (queue.length === 0) {
    return (
      <p className="text-[color:var(--fg-muted)]">Aucune révision à faire pour le moment. Revenez plus tard.</p>
    );
  }

  const done = index >= queue.length;
  const current = queue[index];

  function rate(outcome: Outcome) {
    if (!current) return;
    const key = `${current.surah}:${current.verse}`;
    const before = states[key] ?? current.state;
    setStates((s) => ({ ...s, [key]: applyReview(before, outcome, new Date()) }));
    setCounts((c) => ({ ...c, [outcome]: c[outcome] + 1 }));
    setIndex((i) => i + 1);
  }

  if (done) {
    return (
      <section aria-labelledby="summary" className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8">
        <h2 id="summary" className="text-xl font-semibold text-[color:var(--brand-strong)]">Révision terminée</h2>
        <ul className="mt-6 space-y-2 text-sm">
          <li>Sans aide : {counts.unaided}</li>
          <li>Avec aide : {counts.assisted}</li>
          <li>Oubliés : {counts.failed}</li>
        </ul>
        <p className="mt-6 text-sm text-[color:var(--fg-muted)]">
          Les versets oubliés reviendront demain. Les autres suivent leur calendrier. Ces résultats ne sont pas encore enregistrés.
        </p>
      </section>
    );
  }

  return (
    <section aria-labelledby="review-title" className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8">
      <div className="flex items-center justify-between text-sm text-[color:var(--fg-muted)]">
        <span>{index + 1} / {queue.length}</span>
        <span>Sourate {current!.surah}</span>
      </div>
      <h2 id="review-title" className="mt-6 text-lg font-semibold">Verset {current!.verse}</h2>
      <p className="mt-2 text-sm text-[color:var(--fg-muted)]">Texte non importé. Récitez le verset, puis indiquez comment cela s'est passé.</p>
      <ul className="mt-4 flex flex-wrap gap-2 text-xs text-[color:var(--fg-muted)]">
        {current!.reasons.map((r) => (
          <li key={r} className="rounded-full border border-[color:var(--border)] px-3 py-1">{r}</li>
        ))}
      </ul>
      <div role="group" aria-label="Résultat de la révision" className="mt-8 flex flex-wrap gap-3">
        {OUTCOMES.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => rate(o.id)}
            className="rounded-full border border-[color:var(--border)] px-5 py-2.5 text-sm transition-colors hover:border-[color:var(--accent)]"
          >
            {o.label}
          </button>
        ))}
      </div>
    </section>
  );
}
