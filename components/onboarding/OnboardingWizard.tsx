"use client";

import { useActionState, useMemo, useState } from "react";
import { saveOnboarding, type OnboardingState } from "../../app/onboarding/actions";
import {
  generatePlan,
  parseAnswers,
  OnboardingValidationError,
  type OnboardingAnswers,
} from "../../lib/onboarding/plan";

type Draft = {
  arabicReading: string;
  memorization: string;
  tajwid: string;
  dailyMinutes: string;
  dailyVersesGoal: string;
  language: string;
};

const DEFAULTS: Draft = {
  arabicReading: "",
  memorization: "",
  tajwid: "",
  dailyMinutes: "20",
  dailyVersesGoal: "",
  language: "fr",
};

interface Option {
  value: string;
  label: string;
}

const STEPS: { key: keyof Draft; title: string; options?: Option[] }[] = [
  {
    key: "arabicReading",
    title: "Quel est votre niveau de lecture de l'arabe ?",
    options: [
      { value: "none", label: "Je ne lis pas l'arabe" },
      { value: "letters", label: "Je reconnais quelques lettres" },
      { value: "syllables", label: "Je lis avec effort, syllabe par syllabe" },
      { value: "fluent", label: "Je lis couramment" },
    ],
  },
  {
    key: "memorization",
    title: "Où en est votre mémorisation ?",
    options: [
      { value: "none", label: "Je ne mémorise pas encore" },
      { value: "short_surahs", label: "Quelques courtes sourates" },
      { value: "juz30", label: "Le Juz' 'Amma" },
      { value: "partial", label: "Une partie du Coran" },
      { value: "advanced", label: "Une grande partie ou la totalité" },
    ],
  },
  {
    key: "tajwid",
    title: "Connaissez-vous les règles du Tajwid ?",
    options: [
      { value: "none", label: "Pas du tout" },
      { value: "basic", label: "Les bases" },
      { value: "intermediate", label: "Plusieurs règles" },
      { value: "advanced", label: "Je les maîtrise" },
    ],
  },
  { key: "dailyMinutes", title: "Combien de minutes par jour pouvez-vous consacrer ?" },
  { key: "dailyVersesGoal", title: "Avez-vous un objectif de versets par jour ?" },
  {
    key: "language",
    title: "Quelle est votre langue préférée ?",
    options: [
      { value: "fr", label: "Français" },
      { value: "en", label: "English" },
      { value: "ar", label: "العربية" },
    ],
  },
];

const BTN_PRIMARY =
  "rounded-full bg-[color:var(--brand)] px-7 py-3.5 font-medium text-[color:var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-40";
const BTN_GHOST = "rounded-full px-5 py-3.5 text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]";

function toAnswers(draft: Draft): OnboardingAnswers | string {
  try {
    return parseAnswers({
      ...draft,
      dailyVersesGoal: draft.dailyVersesGoal === "" ? null : draft.dailyVersesGoal,
    });
  } catch (err) {
    return err instanceof OnboardingValidationError ? err.message : "Réponses invalides.";
  }
}

export function OnboardingWizard() {
  const [draft, setDraft] = useState<Draft>(DEFAULTS);
  const [step, setStep] = useState(0);
  const [state, action, pending] = useActionState<OnboardingState, FormData>(saveOnboarding, {});

  const current = STEPS[step]!;
  const isReview = step === STEPS.length;
  const answers = useMemo(() => toAnswers(draft), [draft]);
  const plan = typeof answers === "string" ? null : generatePlan(answers);

  const stepValid = (() => {
    if (step >= STEPS.length) return typeof answers !== "string";
    if (current.key === "dailyMinutes") {
      const n = Number(draft.dailyMinutes);
      return Number.isInteger(n) && n >= 5 && n <= 480;
    }
    if (current.key === "dailyVersesGoal") {
      return draft.dailyVersesGoal === "" || (Number.isInteger(Number(draft.dailyVersesGoal)) && Number(draft.dailyVersesGoal) >= 1 && Number(draft.dailyVersesGoal) <= 300);
    }
    return Boolean(draft[current.key]);
  })();

  function choose(key: keyof Draft, value: string) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  return (
    <div className="w-full max-w-xl">
      <p className="text-sm text-[color:var(--fg-muted)]">
        Étape {Math.min(step + 1, STEPS.length + 1)} sur {STEPS.length + 1}
      </p>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-[color:var(--border)]" aria-hidden>
        <div
          className="h-full rounded-full bg-[color:var(--accent)] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ width: `${((step + 1) / (STEPS.length + 1)) * 100}%` }}
        />
      </div>

      <form action={action} className="mt-12">
        {/* Every answer is posted, whichever step is visible. */}
        {STEPS.map((s) => (
          <input key={s.key} type="hidden" name={s.key} value={draft[s.key]} />
        ))}

        {!isReview ? (
          <fieldset>
            <legend className="text-2xl font-semibold tracking-tight text-[color:var(--brand-strong)]">{current.title}</legend>

            {current.options ? (
              <div className="mt-8 grid gap-3">
                {current.options.map((opt) => {
                  const selected = draft[current.key] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => choose(current.key, opt.value)}
                      className={`rounded-2xl border px-5 py-4 text-start transition-colors ${
                        selected
                          ? "border-[color:var(--accent)] bg-[color:var(--surface)] text-[color:var(--fg)]"
                          : "border-[color:var(--border)] text-[color:var(--fg-muted)] hover:border-[color:var(--accent)]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            ) : current.key === "dailyMinutes" ? (
              <label className="mt-8 block text-sm font-medium">
                Minutes par jour (5 à 480)
                <input
                  type="number"
                  min={5}
                  max={480}
                  value={draft.dailyMinutes}
                  onChange={(e) => choose("dailyMinutes", e.target.value)}
                  className="mt-2 w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3"
                />
              </label>
            ) : (
              <label className="mt-8 block text-sm font-medium">
                Versets par jour (facultatif, 1 à 300)
                <input
                  type="number"
                  min={1}
                  max={300}
                  value={draft.dailyVersesGoal}
                  placeholder="Laisser vide pour une proposition automatique"
                  onChange={(e) => choose("dailyVersesGoal", e.target.value)}
                  className="mt-2 w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3"
                />
              </label>
            )}
          </fieldset>
        ) : (
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[color:var(--brand-strong)]">Votre parcours</h2>
            {plan ? (
              <ul className="mt-8 space-y-3 text-[color:var(--fg)]">
                <li>Objectif : {plan.dailyVersesGoal} verset(s) par jour, pour {plan.dailyMinutes} minutes.</li>
                <li>
                  Point de départ :{" "}
                  {plan.startingPoint === "alphabet" ? "l'alphabet arabe" : plan.startingPoint === "reading" ? "la lecture" : "la mémorisation"}
                  {plan.startSurah !== null ? `, à partir de la sourate ${plan.startSurah}` : ", après un test de placement"}.
                </li>
                <li>Étapes : {plan.modules.join(" · ")}.</li>
                {plan.notes.map((note) => (
                  <li key={note} className="text-sm text-[color:var(--fg-muted)]">{note}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-8 text-[color:var(--fg-muted)]">{typeof answers === "string" ? answers : "Réponses incomplètes."}</p>
            )}
            {state.error ? (
              <p role="alert" className="mt-6 text-sm text-red-700 dark:text-red-300">{state.error}</p>
            ) : null}
          </div>
        )}

        <div className="mt-12 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className={`${BTN_GHOST} disabled:opacity-0`}
          >
            Retour
          </button>

          {!isReview ? (
            <button type="button" onClick={() => setStep((s) => s + 1)} disabled={!stepValid} className={BTN_PRIMARY}>
              Continuer
            </button>
          ) : (
            <button type="submit" disabled={pending || !plan} className={BTN_PRIMARY}>
              {pending ? "Enregistrement…" : "Créer mon parcours"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
