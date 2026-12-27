import { AppShell } from "../../components/app/AppShell";
import { DataNotice } from "../../components/mushaf/DataNotice";
import { Reveal } from "../../components/motion/Reveal";
import { HIZB_COUNT, JUZ_COUNT, PAGE_COUNT, SURAH_COUNT } from "../../lib/quran/repository";
import { getReferenceStatus, listSurahs } from "../../lib/quran/reference";
import { getMyBookmarks } from "../../lib/quran/bookmarks";

type Tab = "sourates" | "pages" | "juz" | "hizb";
const TABS: { id: Tab; label: string; count: number }[] = [
  { id: "sourates", label: "Sourates", count: SURAH_COUNT },
  { id: "pages", label: "Pages", count: PAGE_COUNT },
  { id: "juz", label: "Juz", count: JUZ_COUNT },
  { id: "hizb", label: "Hizb", count: HIZB_COUNT },
];

export default async function MushafIndexPage({ searchParams }: { searchParams: Promise<{ vue?: string }> }) {
  const { vue } = await searchParams;
  const tab = TABS.find((t) => t.id === vue) ?? TABS[0]!;
  const status = await getReferenceStatus();
  const ready = status.state === "ready";
  const surahs = ready && tab.id === "sourates" ? await listSurahs() : [];
  const mine = await getMyBookmarks();

  return (
    <AppShell active="/mushaf">
      <main className="mx-auto max-w-6xl px-6 py-12">
        <Reveal>
          <h1 className="text-3xl font-semibold tracking-tight text-[color:var(--brand-strong)] md:text-4xl">Mushaf</h1>
          <p className="mt-3 max-w-xl text-[color:var(--fg-muted)]">Naviguez par sourate, page, juz ou hizb.</p>
        </Reveal>

        <nav aria-label="Mode de navigation" className="mt-10 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <a
              key={t.id}
              href={`/mushaf?vue=${t.id}`}
              aria-current={t.id === tab.id ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm transition-colors ${
                t.id === tab.id
                  ? "bg-[color:var(--brand)] text-[color:var(--bg)]"
                  : "border border-[color:var(--border)] text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]"
              }`}
            >
              {t.label}
            </a>
          ))}
        </nav>

        <section aria-label="Mes marque-pages" className="mt-10 rounded-2xl border border-[color:var(--border)] p-6">
          <h2 className="font-semibold">Mes marque-pages</h2>
          {!mine.signedIn ? (
            <p className="mt-2 text-sm text-[color:var(--fg-muted)]">
              <a href="/connexion" className="underline">Connectez-vous</a> pour enregistrer vos marque-pages.
            </p>
          ) : mine.items.length === 0 ? (
            <p className="mt-2 text-sm text-[color:var(--fg-muted)]">
              Aucun marque-page. Cliquez sur le numéro d'un verset pour l'ajouter.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {mine.items.map((b) => (
                <li key={`${b.surah}-${b.verse}`}>
                  <a href={`/mushaf/${b.surah}`} className="hover:underline">
                    {b.surahName} ({b.surah}), verset {b.verse}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="mt-10">
          <DataNotice status={status} />
        </div>

        {tab.id === "sourates" ? (
          <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ready
              ? surahs.map((s) => (
                  <li key={s.number}>
                    <a
                      href={`/mushaf/${s.number}`}
                      className="flex items-center justify-between rounded-2xl border border-[color:var(--border)] p-4 hover:border-[color:var(--accent)]"
                    >
                      <span>
                        <span className="text-xs text-[color:var(--accent)]">{s.number}</span>
                        <span className="ms-3 font-medium">{s.nameLatin}</span>
                        <span className="block text-xs text-[color:var(--fg-muted)]">
                          {s.verseCount} versets · {s.revelationType === "meccan" ? "Mecquoise" : "Médinoise"}
                        </span>
                      </span>
                      <span lang="ar" className="text-xl" style={{ fontFamily: "var(--font-quran)" }}>
                        {s.nameArabic}
                      </span>
                    </a>
                  </li>
                ))
              : Array.from({ length: SURAH_COUNT }, (_, i) => i + 1).map((n) => (
                  <li key={n}>
                    <div className="rounded-2xl border border-dashed border-[color:var(--border)] p-4 text-[color:var(--fg-muted)]/70" aria-disabled="true">
                      <span className="text-xs">{n}</span>
                    </div>
                  </li>
                ))}
          </ul>
        ) : ready ? (
          <ul className="mt-10 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-10">
            {Array.from({ length: tab.count }, (_, i) => i + 1).map((n) => (
              <li key={n}>
                <a
                  href={`/mushaf/${tab.id === "pages" ? "page" : tab.id}/${n}`}
                  className="block rounded-xl border border-[color:var(--border)] py-3 text-center text-sm hover:border-[color:var(--accent)]"
                >
                  {n}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-10 text-sm text-[color:var(--fg-muted)]">
            La navigation par {tab.label.toLowerCase()} apparaîtra une fois le texte chargé.
          </p>
        )}
      </main>
    </AppShell>
  );
}
