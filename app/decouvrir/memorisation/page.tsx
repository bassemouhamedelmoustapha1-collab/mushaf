import type { Metadata } from "next";
import { SiteFrame } from "../../../components/site/SiteFrame";
import { EYEBROW, LEAD, SECTION, TITLE } from "../../../components/landing/Sections";
import { Reveal } from "../../../components/motion/Reveal";
import { Bar } from "../../../components/motion/Bar";

export const metadata: Metadata = {
  title: "Mémorisation — MUSHAF",
  description: "Un verset n'est acquis qu'après plusieurs réussites espacées.",
};

const LEVELS = [
  { label: "À découvrir", value: 8 },
  { label: "En apprentissage", value: 24 },
  { label: "En cours de consolidation", value: 36 },
  { label: "À réviser", value: 20 },
  { label: "Maîtrisé", value: 12 },
];

export default function MemorisationPage() {
  return (
    <SiteFrame>
      <section className="mx-auto max-w-6xl px-6 pb-12 pt-24 text-center">
        <Reveal>
          <p className={EYEBROW}>Mémorisation</p>
          <h1 className="mx-auto mt-8 max-w-4xl text-5xl font-semibold leading-[1.04] tracking-tight text-[color:var(--brand-strong)] md:text-6xl">
            Un verset n'est acquis qu'après plusieurs réussites espacées.
          </h1>
          <span className="lp-rule mx-auto" aria-hidden />
          <p className="mx-auto mt-6 max-w-xl text-[color:var(--fg-muted)] leading-relaxed">
            Chaque verset suit cinq niveaux, de « À découvrir » à « Maîtrisé ». Une seule réussite
            ne suffit jamais. Les révisions reviennent au moment où votre mémoire en a besoin.
          </p>
        </Reveal>
      </section>

      <section className={SECTION}>
        <Reveal>
          <div className="mx-auto max-w-3xl rounded-[2.25rem] border border-[color:var(--border)] bg-[color:var(--surface)] p-10">
            <p className="text-sm text-[color:var(--fg-muted)]">Répartition indicative</p>
            <ul className="mt-8 space-y-6">
              {LEVELS.map((level, i) => (
                <li key={level.label}>
                  <div className="flex justify-between text-sm">
                    <span>{level.label}</span>
                    <span className="text-[color:var(--fg-muted)]">{level.value}</span>
                  </div>
                  <div className="mt-2">
                    <Bar value={level.value} max={36} delay={i * 0.1} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <p className="mx-auto mt-6 max-w-3xl text-center text-sm text-[color:var(--fg-muted)]">
            Les chiffres ci-dessus sont un exemple visuel, pas des données réelles.
          </p>
        </Reveal>
      </section>

      <section className={`${SECTION} text-center`}>
        <Reveal>
          <h2 className={TITLE}>Commencez par un petit nombre de versets.</h2>
          <div className="mt-10">
            <a
              href="/inscription"
              className="lp-pill bg-[color:var(--brand)] px-7 py-3.5 text-[color:var(--bg)]"
            >
              Créer mon compte
            </a>
          </div>
        </Reveal>
      </section>
    </SiteFrame>
  );
}
