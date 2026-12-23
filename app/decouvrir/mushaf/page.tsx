import type { Metadata } from "next";
import { SiteFrame } from "../../../components/site/SiteFrame";
import { EYEBROW, LEAD, SECTION, TITLE } from "../../../components/landing/Sections";
import { Reveal } from "../../../components/motion/Reveal";

export const metadata: Metadata = {
  title: "Le Mushaf — MUSHAF",
  description: "Un Mushaf numérique qui reste fidèle au texte vérifié.",
};

const ITEMS = [
  "114 sourates, navigation par page, juz et hizb",
  "Traduction française et anglaise",
  "Récitations audio et lecture verset par verset",
  "Signets et historique de lecture",
];

export default function MushafPage() {
  return (
    <SiteFrame>
      <section className="mx-auto grid max-w-6xl items-center gap-16 px-6 pb-16 pt-24 md:grid-cols-[1.1fr_0.9fr]">
        <Reveal>
          <p className={EYEBROW}>Le Mushaf</p>
          <h1 className="mt-6 text-5xl font-semibold leading-[1.04] tracking-tight text-[color:var(--brand-strong)] md:text-6xl">
            Un Mushaf numérique qui reste fidèle au texte.
          </h1>
          <span className="lp-rule" aria-hidden />
          <p className={LEAD}>
            Le texte arabe vient de sources vérifiées, avec ses diacritiques et ses références.
            Il n'est jamais généré par une intelligence artificielle.
          </p>
          <div className="mt-10">
            <a
              href="/mushaf"
              className="lp-pill bg-[color:var(--brand)] px-7 py-3.5 text-[color:var(--bg)]"
            >
              Ouvrir le Mushaf
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="lp-book" aria-hidden>
            {[0, 1, 2].map((i) => (
              <div key={i} className="lp-leaf">
                <i style={{ width: "88%" }} />
                <i style={{ width: "72%" }} />
                <i style={{ width: "80%" }} />
                <i style={{ width: "56%" }} />
              </div>
            ))}
          </div>
          <p className="mt-8 text-center text-xs text-[color:var(--fg-muted)]">
            Aperçu de mise en page. Texte non affiché.
          </p>
        </Reveal>
      </section>

      <section className={SECTION}>
        <Reveal>
          <h2 className={TITLE}>Ce que vous trouverez dans le Mushaf</h2>
        </Reveal>
        <ul className="mt-12 grid gap-4 md:grid-cols-2">
          {ITEMS.map((item, i) => (
            <Reveal as="li" key={item} delay={i * 0.08}>
              <div className="flex h-full items-start gap-4 rounded-[1.5rem] border border-[color:var(--border)] bg-[color:var(--surface)] p-6">
                <span className="text-xs text-[color:var(--brand)]">{String(i + 1).padStart(2, "0")}</span>
                <p className="text-[color:var(--fg)]">{item}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>
    </SiteFrame>
  );
}
