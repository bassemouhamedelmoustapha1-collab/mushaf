import { notFound } from "next/navigation";
import { AppShell } from "../../../../components/app/AppShell";
import { DataNotice } from "../../../../components/mushaf/DataNotice";
import { UnitReader } from "../../../../components/mushaf/UnitReader";
import { PAGE_COUNT, parseRange } from "../../../../lib/quran/repository";
import { getReferenceStatus, getUnitVerses } from "../../../../lib/quran/reference";

export const dynamic = "force-dynamic";

/** Page reader: verses of this page from the imported reference table. */
export default async function PageReaderPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const number = parseRange(n, PAGE_COUNT);
  if (number === null) notFound();

  const status = await getReferenceStatus();
  const verses = status.state === "ready" ? await getUnitVerses("page", number) : [];

  return (
    <AppShell active="/mushaf">
      <main className="mx-auto max-w-4xl px-6 py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <a href="/mushaf?vue=pages" className="text-sm text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]">← Retour</a>
          <h1 className="text-lg font-semibold">Page {number}</h1>
        </header>
        <div className="mt-10">
          {verses.length > 0 ? (
            <UnitReader kind="page" n={number} verses={verses} total={PAGE_COUNT} />
          ) : (
            <DataNotice status={status} />
          )}
        </div>
      </main>
    </AppShell>
  );
}
