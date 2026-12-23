import type { Metadata } from "next";
import { SiteFrame } from "../../../components/site/SiteFrame";
import { EYEBROW, LEAD } from "../../../components/landing/Sections";
import { Reveal } from "../../../components/motion/Reveal";

export const metadata: Metadata = {
  title: "Professeur IA — MUSHAF",
  description: "Un accompagnement qui explique, encourage et ne juge pas. Bientôt disponible.",
};

const ABILITIES = [
  "Explique une règle de Tajwid",
  "Aide à comprendre un verset",
  "Propose un programme",
  "Identifie vos difficultés récurrentes",
];

export default function ProfesseurPage() {
  return (
    <SiteFrame>
      <section className="mx-auto max-w-6xl px-6 pb-20 pt-24">
        <div className="grid gap-16 md:grid-cols-[1fr_1fr] md:items-start">
          <Reveal>
            <p className={EYEBROW}>Professeur IA</p>
            <h1 className="mt-6 text-5xl font-semibold leading-[1.04] tracking-tight text-[color:var(--brand-strong)] md:text-6xl">
              Un accompagnement qui explique, encourage et ne juge pas.
            </h1>
            <span className="lp-rule" aria-hidden />
            <p className={LEAD}>
              Il explique une règle de Tajwid, aide à comprendre un verset, propose un programme et
              identifie vos difficultés récurrentes.
            </p>
            <p className="mt-8 inline-flex rounded-full border border-[color:var(--border)] px-4 py-2 text-sm text-[color:var(--fg-muted)]">
              Disponible prochainement. Cette fonction n'est pas encore active.
            </p>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="rounded-[2.25rem] bg-[color:var(--brand)] p-10 text-[color:var(--bg)]">
              <p className="text-sm opacity-75">Ce qu'il fera</p>
              <ul className="mt-8 space-y-6">
                {ABILITIES.map((item, i) => (
                  <li key={item} className="flex items-center gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color:var(--bg)]/15 text-sm">
                      {i + 1}
                    </span>
                    <span className="text-lg">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>
    </SiteFrame>
  );
}
