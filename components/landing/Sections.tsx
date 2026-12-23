import { Reveal } from "../motion/Reveal";
import { MushafCarousel } from "./MushafCarousel";
import { SITE_NAV } from "./Header";

export const SECTION = "mx-auto max-w-6xl px-6 py-28";
export const EYEBROW = "lp-badge";
export const TITLE = "mt-6 text-3xl font-semibold tracking-tight text-[color:var(--brand-strong)] md:text-4xl";
export const LEAD = "mt-5 max-w-xl text-[color:var(--fg-muted)] leading-relaxed";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-16">
      <div className="mx-auto max-w-6xl px-6 text-center">
        <Reveal>
          <p className={`${EYEBROW} hero-pop`}>Lecture · Apprentissage · Mémorisation</p>
          <h1 className="mx-auto mt-8 max-w-4xl text-5xl font-semibold leading-[1.02] tracking-tight text-[color:var(--brand-strong)] md:text-7xl">
            <span className="hero-line hero-line-1">Le Coran, avec la sérénité</span>{" "}
            <span className="hero-line hero-line-2">d'un livre et la rigueur d'une méthode.</span>
          </h1>
          <p className="hero-fade mx-auto mt-6 max-w-xl text-[color:var(--fg-muted)] leading-relaxed">
            MUSHAF accompagne chaque lecteur, du premier alphabet jusqu'au Hifz, avec un suivi
            quotidien et des révisions qui s'adaptent à votre mémoire.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <div className="lp-ring">
              <a href="/inscription" className="lp-cta">
                Commencer gratuitement
              </a>
            </div>
            <a
              href="#explorer"
              className="lp-pill border border-[color:var(--border)] bg-[color:var(--surface)] px-7 py-3.5 text-[color:var(--fg)]"
            >
              Découvrir MUSHAF
            </a>
          </div>
        </Reveal>
      </div>

      <div className="mc-wrap hero-band mt-14">
        <MushafCarousel />
        <svg className="lp-doodle absolute left-[9%] top-[8%] hidden w-14 md:block" viewBox="0 0 60 60" aria-hidden>
          <path className="hero-draw" pathLength={1} d="M14 52 L30 6 M32 52 L48 6" />
        </svg>
        <svg className="lp-doodle absolute right-[14%] top-[30%] hidden w-28 md:block" viewBox="0 0 120 90" aria-hidden>
          <path className="hero-draw" pathLength={1} d="M14 14 C 64 4, 98 30, 104 78 M96 66 L104 80 L114 70" />
        </svg>
        <span className="lp-note left-[6%] top-[62%] -rotate-6 hidden md:block">
          Une seule réussite ne suffit jamais
        </span>
        <span className="lp-note right-[6%] top-[10%] rotate-6 hidden md:block">
          Jamais généré par une IA
        </span>
      </div>
    </section>
  );
}

const EXPLORE = [
  {
    href: "/decouvrir/mushaf",
    eyebrow: "Le Mushaf",
    title: "Un Mushaf numérique qui reste fidèle au texte.",
  },
  {
    href: "/decouvrir/memorisation",
    eyebrow: "Mémorisation",
    title: "Un verset n'est acquis qu'après plusieurs réussites espacées.",
  },
  {
    href: "/decouvrir/professeur",
    eyebrow: "Professeur IA",
    title: "Un accompagnement qui explique, encourage et ne juge pas.",
  },
  {
    href: "/decouvrir/tajwid",
    eyebrow: "Tajwid",
    title: "Les règles, une par une, avec des exercices.",
  },
];

export function ExploreGrid() {
  return (
    <section id="explorer" className={SECTION}>
      <Reveal>
        <p className={EYEBROW}>Explorer</p>
        <h2 className={TITLE}>Quatre espaces, un même principe : lire avec méthode.</h2>
      </Reveal>
      <ul className="mt-12 grid gap-6 md:grid-cols-2">
        {EXPLORE.map((item, i) => (
          <Reveal as="li" key={item.href} delay={i * 0.08}>
            <a
              href={item.href}
              className="group block h-full rounded-[2rem] border border-[color:var(--border)] bg-[color:var(--surface)] p-8 transition-transform duration-500 hover:-translate-y-1"
            >
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--brand)]">
                {item.eyebrow}
              </span>
              <p className="mt-4 text-xl font-semibold tracking-tight text-[color:var(--brand-strong)]">
                {item.title}
              </p>
              <span className="mt-8 inline-block text-sm text-[color:var(--brand)] transition-transform duration-500 group-hover:translate-x-1">
                Découvrir →
              </span>
            </a>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

export function FinalCta() {
  return (
    <section id="inscription" className={SECTION}>
      <Reveal>
        <div className="rounded-[2.5rem] bg-[color:var(--brand)] px-8 py-20 text-center text-[color:var(--bg)]">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">
            Une routine de quelques minutes par jour suffit pour commencer.
          </h2>
          <p className="mx-auto mt-5 max-w-lg opacity-80">
            Quelques questions suffisent pour préparer votre parcours personnalisé.
          </p>
          <a
            href="/inscription"
            className="lp-pill mt-10 bg-[color:var(--bg)] px-7 py-3.5 font-medium text-[color:var(--brand-strong)] transition-opacity hover:opacity-90"
          >
            Créer mon compte
          </a>
        </div>
      </Reveal>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-[color:var(--border)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold tracking-[0.2em] text-[color:var(--brand-strong)]">MUSHAF</p>
          <p className="mt-2 text-sm text-[color:var(--fg-muted)]">
            Un outil d'étude. Il ne remplace pas un enseignant qualifié.
          </p>
        </div>
        <nav aria-label="Pied de page" className="flex flex-wrap gap-6 text-sm text-[color:var(--fg-muted)]">
          {SITE_NAV.map((item) => (
            <a key={item.href} href={item.href} className="transition-colors hover:text-[color:var(--fg)]">
              {item.label}
            </a>
          ))}
        </nav>
        <p className="text-sm text-[color:var(--fg-muted)]">© {new Date().getFullYear()} MUSHAF</p>
      </div>
    </footer>
  );
}
