import { ThemeSwitcher } from "../ThemeSwitcher";

export const SITE_NAV = [
  { href: "/decouvrir/mushaf", label: "Mushaf" },
  { href: "/decouvrir/memorisation", label: "Mémorisation" },
  { href: "/decouvrir/professeur", label: "Professeur IA" },
  { href: "/decouvrir/tajwid", label: "Tajwid" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-[color:var(--border)] bg-[color:var(--bg)]/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a
          href="/"
          className="text-lg font-semibold tracking-[0.2em] text-[color:var(--brand-strong)]"
          style={{ fontFamily: "var(--font-inter-tight), var(--font-sans), sans-serif" }}
        >
          MUSHAF
        </a>

        <nav aria-label="Navigation principale" className="hidden gap-8 md:flex">
          {SITE_NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm text-[color:var(--fg-muted)] transition-colors hover:text-[color:var(--fg)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeSwitcher />
          <a
            href="/connexion"
            className="lp-pill hidden border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-2 text-sm text-[color:var(--fg)] sm:inline-flex"
          >
            Se connecter
          </a>
          <a
            href="/inscription"
            className="lp-pill hidden bg-[color:var(--brand)] px-4 py-2 text-sm text-[color:var(--bg)] sm:inline-flex"
          >
            Commencer
          </a>
        </div>
      </div>
    </header>
  );
}
