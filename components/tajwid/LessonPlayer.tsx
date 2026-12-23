"use client";

import { useMemo, useState } from "react";
import { PASS_SCORE, isPassing, scoreAnswers } from "../../lib/tajwid/progress";
import type { Lesson } from "../../lib/tajwid/lessons";

/**
 * One lesson: rules, then exercises. Scoring is local and encouraging:
 * a low score invites another try, never a reproach.
 */
export function LessonPlayer({ lesson, nextHref }: { lesson: Lesson; nextHref: string | null }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => lesson.exercises.map(() => null));
  const [submitted, setSubmitted] = useState(false);
  const score = useMemo(() => scoreAnswers(lesson.exercises, answers), [lesson.exercises, answers]);
  const allAnswered = answers.every((a) => a !== null);
  const passed = submitted && isPassing(score);

  function choose(exercise: number, choice: number) {
    if (submitted) return;
    setAnswers((prev) => prev.map((a, i) => (i === exercise ? choice : a)));
  }

  function retry() {
    setAnswers(lesson.exercises.map(() => null));
    setSubmitted(false);
  }

  return (
    <div className="space-y-10">
      <section aria-labelledby="rules" className="space-y-6">
        <h2 id="rules" className="text-lg font-semibold">Explications</h2>
        {lesson.rules.map((rule) => (
          <article key={rule.title} className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6">
            <h3 className="font-medium text-[color:var(--brand-strong)]">{rule.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[color:var(--fg-muted)]">{rule.body}</p>
          </article>
        ))}
        <p className="text-xs text-[color:var(--fg-muted)]">
          {lesson.examples.length === 0
            ? "Les exemples coraniques de cette leçon seront ajoutés depuis le texte vérifié."
            : null}
        </p>
      </section>

      <section aria-labelledby="exercises" className="space-y-6">
        <h2 id="exercises" className="text-lg font-semibold">Exercices</h2>
        {lesson.exercises.map((ex, i) => (
          <fieldset key={ex.question} className="rounded-2xl border border-[color:var(--border)] p-6">
            <legend className="px-1 font-medium">{i + 1}. {ex.question}</legend>
            <div className="mt-4 flex flex-wrap gap-2">
              {ex.choices.map((choice, c) => {
                const selected = answers[i] === c;
                const correct = submitted && c === ex.answer;
                const wrong = submitted && selected && c !== ex.answer;
                return (
                  <button
                    key={choice}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => choose(i, c)}
                    className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                      correct
                        ? "border-[color:var(--brand)] bg-[color:var(--brand)] text-[color:var(--bg)]"
                        : wrong
                          ? "border-red-400 text-red-700 dark:text-red-300"
                          : selected
                            ? "border-[color:var(--accent)] bg-[color:var(--surface)]"
                            : "border-[color:var(--border)] text-[color:var(--fg-muted)] hover:border-[color:var(--accent)]"
                    }`}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
            {submitted ? <p className="mt-4 text-sm text-[color:var(--fg-muted)]">{ex.explanation}</p> : null}
          </fieldset>
        ))}

        <div className="flex flex-wrap items-center gap-4">
          {!submitted ? (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={() => setSubmitted(true)}
              className="rounded-full bg-[color:var(--brand)] px-7 py-3 font-medium text-[color:var(--bg)] disabled:opacity-40"
            >
              Voir mon résultat
            </button>
          ) : (
            <>
              <p role="status" className="text-sm">
                Score : <span className="font-semibold">{score} %</span>{" "}
                {passed
                  ? `· Leçon validée (seuil : ${PASS_SCORE} %).`
                  : `· Il vous faut ${PASS_SCORE} % pour valider. Relisez les explications et réessayez.`}
              </p>
              {!passed ? (
                <button type="button" onClick={retry} className="rounded-full border border-[color:var(--border)] px-5 py-2.5 text-sm">
                  Réessayer
                </button>
              ) : nextHref ? (
                <p className="text-xs text-[color:var(--fg-muted)]">
                  La leçon suivante s'ouvrira une fois la progression enregistrée.
                </p>
              ) : null}
            </>
          )}
        </div>
        <p className="text-xs text-[color:var(--fg-muted)]">
          Le résultat n'est pas encore enregistré. Ces contenus sont à faire valider par un enseignant qualifié.
        </p>
      </section>
    </div>
  );
}
