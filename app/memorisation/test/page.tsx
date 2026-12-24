import { AppShell } from "../../../components/app/AppShell";
import { Reveal } from "../../../components/motion/Reveal";
import { RecitationTest } from "../../../components/hifz/RecitationTest";
import { getPageVerses, randomPageNumber } from "../../../lib/quran/page";

// Reads the user's session and the reference table on every request.
export const dynamic = "force-dynamic";

export default async function RecitationTestPage() {
  const page = randomPageNumber();
  const verses = await getPageVerses(page);

  return (
    <AppShell active="/memorisation">
      <main className="mx-auto max-w-4xl px-6 py-12">
        <Reveal>
          <h1 className="text-3xl font-semibold tracking-tight text-[color:var(--brand-strong)] md:text-4xl">
            Test de lecture
          </h1>
          <p className="mt-3 max-w-xl text-[color:var(--fg-muted)]">
            Une page tirée au hasard. Lisez-la à voix haute, puis arrêtez l'enregistrement pour voir ce qui a été retrouvé.
          </p>
        </Reveal>
        <div className="mt-12">
          {verses.length === 0 ? (
            <p className="text-[color:var(--fg-muted)]">Le texte de cette page n'est pas encore disponible.</p>
          ) : (
            <RecitationTest
              page={page}
              verses={verses}
              recognitionAvailable={Boolean(process.env.RECOGNITION_URL)}
            />
          )}
        </div>
      </main>
    </AppShell>
  );
}
