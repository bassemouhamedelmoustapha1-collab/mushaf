"use client";

import { useMemo, useState } from "react";
import {
  SELECTION_MESSAGES,
  STAGES,
  allRated,
  applyEvaluation,
  maskRatio,
  nextStage,
  previousStage,
  validateSelection,
  versesInSelection,
  type Ratings,
  type Selection,
  type StageId,
} from "../../lib/hifz/session";
import { newVerseState, LEVELS, type Level, type Outcome, type VerseSrsState } from "../../lib/srs/srs";

const LEVEL_LABELS: Record<Level, string> = {
  discover: "À découvrir",
  learning: "En apprentissage",
  consolidation: "En cours de consolidation",
  review: "À réviser",
  mastered: "Maîtrisé",
};

const OUTCOMES: { id: Outcome; label: string }[] = [
  { id: "unaided", label: "Sans aide" },
  { id: "assisted", label: "Avec aide" },
  { id: "failed", label: "Oublié" },
];

const GUIDED_ROUNDS = 4;
const INPUT = "mt-2 w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3 text-[color:var(--fg)]";
const BTN = "rounded-full px-5 py-3 text-sm font-medium transition-opacity disabled:opacity-40";

/**
 * Step-by-step memorization session. The verse text is not loaded yet, so each
 * verse is shown by number only. Results are kept in memory until persistence
 * is wired in.
 */
export function HifzSession() {
  const [stageId, setStageId] = useState<StageId>("selection");
  const [selection, setSelection] = useState<Selection>({ surah: 1, fromVerse: 1, toVerse: 5 });
  const [guidedRound, setGuidedRound] = useState(0);
  const [ratings, setRatings] = useState<Ratings>({});
  const [states, setStates] = useState<Record<number, VerseSrsState>>({});
  const [evaluated, setEvaluated] = useState(false);

  const selectionError = validateSelection(selection);
  const verses = useMemo(() => (selectionError ? [] : versesInSelection(selection)), [selection, selectionError]);
  const stage = STAGES.find((s) => s.id === stageId)!;
  const next = nextStage(stageId);
  const prev = previousStage(stageId);

  const canAdvance = (() => {
    if (stageId === "selection") return selectionError === null;
    if (stageId === "evaluation") return allRated(verses, ratings);
    return true;
  })();

  function goTo(id: StageId) {
    // Stages are sequential: no jump past the next one, and no validation before every verse is rated.
    const target = STAGES.findIndex((s) => s.id === id);
    const currentIndex = STAGES.findIndex((s) => s.id === stageId);
    if (target > currentIndex + 1) return;
    if (id === "validation" && !allRated(verses, ratings)) return;
    if (id === "validation") {
      setStates(applyEvaluation(
        Object.fromEntries(verses.map((v) => [v, states[v] ?? newVerseState()])),
        ratings,
        new Date(),
      ));
      setEvaluated(true);
    }
    setStageId(id);
  }

  function rate(verse: number, outcome: Outcome) {
    setRatings((r) => ({ ...r, [verse]: outcome }));
  }

  return (
    <div className="space-y-10">
      <ol aria-label="Étapes de la session" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STAGES.map((s, i) => {
          const current = s.id === stageId;
          const done = STAGES.findIndex((x) => x.id === stageId) > i;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => goTo(s.id)}
                disabled={i > STAGES.findIndex((x) => x.id === stageId) + 1}
                aria-current={current ? "step" : undefined}
                className={`w-full rounded-2xl border px-3 py-3 text-start text-xs transition-colors ${
                  current
                    ? "border-[color:var(--accent)] bg-[color:var(--surface)] text-[color:var(--fg)]"
                    : done
                      ? "border-[color:var(--border)] text-[color:var(--brand-strong)]"
                      : "border-[color:var(--border)] text-[color:var(--fg-muted)]"
                }`}
              >
                <span className="block text-[10px] text-[color:var(--accent)]">{i + 1}</span>
                {s.title}
              </button>
            </li>
          );
        })}
      </ol>

      <section aria-labelledby="stage-title" className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8">
        <h2 id="stage-title" className="text-xl font-semibold text-[color:var(--brand-strong)]">{stage.title}</h2>
        <p className="mt-2 text-sm text-[color:var(--fg-muted)]">{stage.description}</p>

        <div className="mt-8">
          {stageId === "selection" && (
            <div className="grid gap-5 md:grid-cols-3">
              <label className="block text-sm font-medium">
                Sourate (1 à 114)
                <input type="number" min={1} max={114} className={INPUT} value={selection.surah}
                  onChange={(e) => setSelection({ ...selection, surah: Number(e.target.value) })} />
              </label>
              <label className="block text-sm font-medium">
                Du verset
                <input type="number" min={1} className={INPUT} value={selection.fromVerse}
                  onChange={(e) => setSelection({ ...selection, fromVerse: Number(e.target.value) })} />
              </label>
              <label className="block text-sm font-medium">
                Au verset
                <input type="number" min={1} className={INPUT} value={selection.toVerse}
                  onChange={(e) => setSelection({ ...selection, toVerse: Number(e.target.value) })} />
              </label>
              {selectionError && (
                <p role="alert" className="md:col-span-3 text-sm text-red-700 dark:text-red-300">{SELECTION_MESSAGES[selectionError]}</p>
              )}
              <p className="md:col-span-3 text-xs text-[color:var(--fg-muted)]">
                Proposition automatique d'un passage : disponible avec le professeur IA.
              </p>
            </div>
          )}

          {stageId !== "selection" && (
            <ul className="space-y-3">
              {verses.map((v) => (
                <li key={v} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[color:var(--border)] p-4">
                  <span className="text-sm">
                    Verset {v} <span className="text-[color:var(--fg-muted)]">· texte non importé</span>
                  </span>
                  {stageId === "guided" && (
                    <span className="text-xs text-[color:var(--fg-muted)]">
                      Masquage : {Math.round(maskRatio(guidedRound, GUIDED_ROUNDS) * 100)} %
                    </span>
                  )}
                  {stageId === "evaluation" && (
                    <div role="group" aria-label={`Évaluation du verset ${v}`} className="flex gap-2">
                      {OUTCOMES.map((o) => (
                        <button key={o.id} type="button" aria-pressed={ratings[v] === o.id} onClick={() => rate(v, o.id)}
                          className={`rounded-full border px-3 py-1.5 text-xs ${ratings[v] === o.id
                            ? "border-[color:var(--accent)] bg-[color:var(--bg)]"
                            : "border-[color:var(--border)] text-[color:var(--fg-muted)]"}`}>
                          {o.label}
                        </button>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          {stageId === "guided" && (
            <div className="mt-6 flex items-center gap-3">
              <button type="button" className={`${BTN} border border-[color:var(--border)]`} disabled={guidedRound === 0}
                onClick={() => setGuidedRound((r) => Math.max(0, r - 1))}>Tour précédent</button>
              <span className="text-sm text-[color:var(--fg-muted)]">Tour {guidedRound + 1} / {GUIDED_ROUNDS}</span>
              <button type="button" className={`${BTN} border border-[color:var(--border)]`} disabled={guidedRound >= GUIDED_ROUNDS - 1}
                onClick={() => setGuidedRound((r) => Math.min(GUIDED_ROUNDS - 1, r + 1))}>Tour suivant</button>
            </div>
          )}

          {stageId === "validation" && (
            <div className="space-y-3">
              {!evaluated || verses.length === 0 ? (
                <p className="text-sm text-[color:var(--fg-muted)]">Rien à valider pour l'instant.</p>
              ) : (
                <ul className="space-y-2">
                  {verses.map((v) => (
                    <li key={v} className="flex justify-between text-sm">
                      <span>Verset {v}</span>
                      <span className="text-[color:var(--brand-strong)]">{LEVEL_LABELS[(states[v]?.level ?? "discover") as Level]}</span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-[color:var(--fg-muted)]">
                Un verset n'est « Maîtrisé » qu'après plusieurs réussites espacées. Ces résultats ne sont pas encore enregistrés.
              </p>
              <p className="text-xs text-[color:var(--fg-muted)]">Niveaux : {LEVELS.map((l) => LEVEL_LABELS[l]).join(" · ")}.</p>
            </div>
          )}
        </div>
      </section>

      <div className="flex items-center justify-between">
        <button type="button" className={`${BTN} text-[color:var(--fg-muted)]`} disabled={!prev} onClick={() => prev && goTo(prev)}>
          Étape précédente
        </button>
        <button type="button" className={`${BTN} bg-[color:var(--brand)] text-[color:var(--bg)]`} disabled={!next || !canAdvance}
          onClick={() => next && goTo(next)}>
          {next ? "Étape suivante" : "Terminé"}
        </button>
      </div>
    </div>
  );
}
