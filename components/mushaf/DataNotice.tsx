import type { DataStatus } from "../../lib/quran/repository";

/** Explains, in plain words, why the reader has no text yet. */
export function DataNotice({ status }: { status: DataStatus }) {
  if (status.state === "ready") return null;
  return (
    <div role="status" className="mx-auto max-w-xl rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8 text-center">
      <p className="text-lg font-medium text-[color:var(--brand-strong)]">Texte du Mushaf non disponible</p>
      <p className="mt-3 text-sm leading-relaxed text-[color:var(--fg-muted)]">{status.reason}</p>
      <p className="mt-3 text-sm leading-relaxed text-[color:var(--fg-muted)]">
        Aucun verset n'est affiché ni généré tant que la source n'est pas vérifiée et importée.
      </p>
    </div>
  );
}
