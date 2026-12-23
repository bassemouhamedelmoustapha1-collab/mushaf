import type { Metadata } from "next";
import { SiteFrame } from "../../../components/site/SiteFrame";
import { EYEBROW, LEAD, SECTION, TITLE } from "../../../components/landing/Sections";
import { Reveal } from "../../../components/motion/Reveal";

export const metadata: Metadata = {
  title: "Tajwid — MUSHAF",
  description: "Les règles, une par une, avec des exercices.",
};

const TOPICS = [
  "Points d'articulation",
  "Nun Sakinah et Tanwin",
  "Mim Sakinah",
  "Madd",
  "Qalqalah",
  "Ghunnah",
  "Arrêt et reprise",
];

export default function TajwidPage() {
  return (
    <SiteFrame>
      <section className="mx-auto max-w-6xl px-6 pb-12 pt-24">
        <Reveal>
          <p className={EYEBROW}>Tajwid</p>
          <h1 className="mt-6 max-w-3xl text-5xl font-semibold leading-[1.04] tracking-tight text-[color:var(--brand-strong)] md:text-6xl">
            Les règles, une par une, avec des exercices.
          </h1>
          <span className="lp-rule" aria-hidden />
          <p className={LEAD}>
            Chaque leçon contient une explication, un exemple coranique vérifié et un exercice.
          </p>
          <div className="mt-10">
            <a
              href="/tajwid"
              className="lp-pill bg-[color:var(--brand)] px-7 py-3.5 text-[color:var(--bg)]"
            >
              Voir les leçons
            </a>
          </div>
        </Reveal>
      </section>

      <section className={SECTION}>
        <Reveal>
          <h2 className={TITLE}>Les thèmes étudiés</h2>
        </Reveal>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TOPICS.map((topic, i) => (
            <Reveal as="li" key={topic} delay={i * 0.06}>
              <div className="h-full rounded-[1.5rem] border border-[color:var(--border)] bg-[color:var(--surface)] p-6 transition-transform duration-500 hover:-translate-y-1">
                <span className="text-xs text-[color:var(--brand)]">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-3 font-medium">{topic}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>
    </SiteFrame>
  );
}
