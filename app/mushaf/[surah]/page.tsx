import { notFound } from "next/navigation";
import { AppShell } from "../../../components/app/AppShell";
import { DataNotice } from "../../../components/mushaf/DataNotice";
import { ReaderSettings } from "../../../components/mushaf/ReaderSettings";
import { notImportedRepository, parseSurahParam } from "../../../lib/quran/repository";

/** Reader shell for one surah. Text, verses and audio appear once data is imported. */
export default async function SurahReaderPage({ params }: { params: Promise<{ surah: string }> }) {
  const { surah } = await params;
  const number = parseSurahParam(surah);
  if (number === null) notFound();

  const status = await notImportedRepository.status();
  const meta = await notImportedRepository.getSurah(number);

  return (
    <AppShell active="/mushaf">
      <main className="mx-auto max-w-4xl px-6 py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <a href="/mushaf" className="text-sm text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]">← Sourates</a>
          <h1 className="text-lg font-semibold">
            Sourate {number}
            {meta ? <span className="ms-2 font-normal text-[color:var(--fg-muted)]">{meta.nameLatin}</span> : null}
          </h1>
        </header>

        <div className="sticky top-0 z-20 mt-6 rounded-2xl border border-[color:var(--border)] bg-[color:var(--bg)]/90 p-3 backdrop-blur">
          <ReaderSettings />
        </div>

        <section aria-label="Texte de la sourate" className="mt-12">
          {status.state === "ready" && meta ? (
            <p className="text-center text-sm text-[color:var(--fg-muted)]">Les versets s'afficheront ici.</p>
          ) : (
            <DataNotice status={status} />
          )}
        </section>

        <section aria-label="Audio" className="mt-12 rounded-2xl border border-[color:var(--border)] p-6">
          <label className="block text-sm font-medium">
            Récitateur
            <select disabled className="mt-2 w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3 text-[color:var(--fg-muted)]">
              <option>Aucun récitateur configuré</option>
            </select>
          </label>
          <p className="mt-3 text-xs text-[color:var(--fg-muted)]">L'audio sera disponible avec les fichiers vérifiés.</p>
        </section>
      </main>
    </AppShell>
  );
}
