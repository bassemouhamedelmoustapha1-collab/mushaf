import { notFound } from "next/navigation";
import { AppShell } from "../../../components/app/AppShell";
import { DataNotice } from "../../../components/mushaf/DataNotice";
import { ReaderSettings } from "../../../components/mushaf/ReaderSettings";
import { parseSurahParam } from "../../../lib/quran/repository";
import { getReferenceStatus, getSurah, getSurahVerses } from "../../../lib/quran/reference";
import { getMyBookmarks } from "../../../lib/quran/bookmarks";
import { VerseMarker } from "../../../components/mushaf/VerseMarker";

export const dynamic = "force-dynamic";

/** Reader for one surah: verified Uthmani text from the imported reference table. */
export default async function SurahReaderPage({ params }: { params: Promise<{ surah: string }> }) {
  const { surah } = await params;
  const number = parseSurahParam(surah);
  if (number === null) notFound();

  const status = await getReferenceStatus();
  const meta = status.state === "ready" ? await getSurah(number) : null;
  const verses = meta ? await getSurahVerses(number) : [];
  const mine = await getMyBookmarks();
  const marked = new Set(mine.items.filter((b) => b.surah === number).map((b) => b.verse));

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
          {meta && verses.length > 0 ? (
            <>
              <p className="mb-8 text-center text-sm text-[color:var(--fg-muted)]">
                Texte Uthmani, source : Tanzil (licence CC BY 3.0)
              </p>
              <article lang="ar" dir="rtl" className="text-right leading-[2.6]" style={{ fontFamily: "var(--font-quran)", fontSize: "1.7rem" }}>
                {verses.map((v) => (
                  <span key={v.number}>
                    {v.text}{" "}
                    <VerseMarker surah={number} verse={v.number} marked={marked.has(v.number)} signedIn={mine.signedIn} />{" "}
                  </span>
                ))}
              </article>
            </>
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
