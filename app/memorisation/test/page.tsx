import { AppShell } from "../../../components/app/AppShell";
import { Reveal } from "../../../components/motion/Reveal";
import { RecitationTest } from "../../../components/hifz/RecitationTest";
import { getPageVerses, randomPageNumber } from "../../../lib/quran/page";
import { createClient } from "../../../lib/supabase/server";

// Reads the user's session and the reference table on every request.
export const dynamic = "force-dynamic";

interface PastTest {
  id: string;
  page: number;
  words_total: number;
  words_found: number;
  created_at: string;
}

export default async function RecitationTestPage() {
  const page = randomPageNumber();
  const verses = await getPageVerses(page);

  const supabase = await createClient();
  const { data: history } = await supabase
    .from("recitation_tests")
    .select("id, page, words_total, words_found, created_at")
    .order("created_at", { ascending: false })
    .limit(5);
  const past = (history ?? []) as PastTest[];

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
        {past.length > 0 ? (
          <section className="mt-16">
            <h2 className="text-xl font-semibold">Vos derniers tests</h2>
            <ul className="mt-4 divide-y divide-[color:var(--border)]">
              {past.map((t) => (
                <li key={t.id} className="flex justify-between py-3 text-sm">
                  <span>
                    Page {t.page} — {new Date(t.created_at).toLocaleDateString("fr-FR")}
                  </span>
                  <span className="text-[color:var(--fg-muted)]">
                    {t.words_found} / {t.words_total} mots retrouvés
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
    </AppShell>
  );
}
