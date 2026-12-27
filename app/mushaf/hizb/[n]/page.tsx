import { notFound } from "next/navigation";
import { AppShell } from "../../../../components/app/AppShell";
import { DataNotice } from "../../../../components/mushaf/DataNotice";
import { UnitReader } from "../../../../components/mushaf/UnitReader";
import { HIZB_COUNT, parseRange } from "../../../../lib/quran/repository";
import { getReferenceStatus, getUnitVerses } from "../../../../lib/quran/reference";
import { getMyBookmarks, bookmarkKey } from "../../../../lib/quran/bookmarks";

export const dynamic = "force-dynamic";

/** Hizb reader: verses of this hizb from the imported reference table. */
export default async function HizbReaderPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const number = parseRange(n, HIZB_COUNT);
  if (number === null) notFound();

  const status = await getReferenceStatus();
  const verses = status.state === "ready" ? await getUnitVerses("hizb", number) : [];
  const mine = await getMyBookmarks();
  const bookmarked = mine.items.map((b) => bookmarkKey(b.surah, b.verse));

  return (
    <AppShell active="/mushaf">
      <main className="mx-auto max-w-4xl px-6 py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <a href="/mushaf?vue=hizb" className="text-sm text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]">← Retour</a>
          <h1 className="text-lg font-semibold">Hizb {number}</h1>
        </header>
        <div className="mt-10">
          {verses.length > 0 ? (
            <UnitReader kind="hizb" n={number} verses={verses} bookmarked={bookmarked} signedIn={mine.signedIn} total={HIZB_COUNT} />
          ) : (
            <DataNotice status={status} />
          )}
        </div>
      </main>
    </AppShell>
  );
}
