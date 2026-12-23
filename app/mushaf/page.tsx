import { AppShell } from "../../components/app/AppShell";
import { DataNotice } from "../../components/mushaf/DataNotice";
import { Reveal } from "../../components/motion/Reveal";
import { HIZB_COUNT, JUZ_COUNT, PAGE_COUNT, SURAH_COUNT, notImportedRepository, surahNumbers } from "../../lib/quran/repository";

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
  const status = await notImportedRepository.status();
  const ready = status.state === "ready";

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

        <div className="mt-10">
          <DataNotice status={status} />
        </div>

        {tab.id === "sourates" ? (
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {surahNumbers().map((n) => (
              <li key={n}>
                {ready ? (
                  <a href={`/mushaf/${n}`} className="block rounded-2xl border border-[color:var(--border)] p-4 hover:border-[color:var(--accent)]">
                    <span className="text-xs text-[color:var(--accent)]">{n}</span>
                  </a>
                ) : (
                  <div className="rounded-2xl border border-dashed border-[color:var(--border)] p-4 text-[color:var(--fg-muted)]/70" aria-disabled="true">
                    <span className="text-xs">{n}</span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-10 text-sm text-[color:var(--fg-muted)]">
            La navigation par {tab.label.toLowerCase()} ({tab.count} entrées) sera disponible lorsque les métadonnées seront importées.
          </p>
        )}
      </main>
    </AppShell>
  );
}
