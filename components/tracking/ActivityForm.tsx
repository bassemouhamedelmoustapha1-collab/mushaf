"use client";

import { useActionState } from "react";
import { recordActivity, type ActivityState } from "../../app/suivi/actions";

const INPUT =
  "mt-2 w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--bg)] px-4 py-3 text-[color:var(--fg)] outline-none focus:border-[color:var(--accent)]";

export function ActivityForm({ today }: { today: string }) {
  const [state, action, pending] = useActionState<ActivityState, FormData>(recordActivity, {});

  return (
    <form action={action} className="grid gap-5 md:grid-cols-2">
      <label className="block text-sm font-medium">
        Date
        <input name="date" type="date" defaultValue={today} max={today} required className={INPUT} />
      </label>
      <label className="block text-sm font-medium">
        Minutes d'étude
        <input name="minutes" type="number" min={0} max={480} defaultValue={0} className={INPUT} />
      </label>
      <label className="block text-sm font-medium">
        Versets appris
        <input name="verses_learned" type="number" min={0} max={300} defaultValue={0} className={INPUT} />
      </label>
      <label className="block text-sm font-medium">
        Versets révisés
        <input name="verses_revised" type="number" min={0} max={300} defaultValue={0} className={INPUT} />
      </label>

      <div className="md:col-span-2 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-[color:var(--brand)] px-7 py-3.5 font-medium text-[color:var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {pending ? "Enregistrement…" : "Ajouter à ce jour"}
        </button>
        {state.error ? (
          <p role="alert" className="text-sm text-red-700 dark:text-red-300">{state.error}</p>
        ) : null}
        {state.saved ? (
          <p role="status" className="text-sm text-[color:var(--fg-muted)]">Séance enregistrée. Merci.</p>
        ) : null}
      </div>
    </form>
  );
}
