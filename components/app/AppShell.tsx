import type { ReactNode } from "react";
import { signOut } from "../../app/(auth)/actions";

/** Sections of the app. Items without a route yet are shown as "bientôt". */
const NAV: { label: string; href?: string }[] = [
  { label: "Accueil", href: "/tableau-de-bord" },
  { label: "Mushaf", href: "/mushaf" },
  { label: "Mémorisation", href: "/memorisation" },
  { label: "Révisions", href: "/revisions" },
  { label: "Tajwid", href: "/tajwid" },
  { label: "Professeur IA" },
  { label: "Suivi", href: "/suivi" },
];

export function AppShell({ active, children }: { active: string; children: ReactNode }) {
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[240px_1fr]">
      <aside className="hidden border-r border-[color:var(--border)] px-6 py-8 md:block">
        <a href="/tableau-de-bord" className="text-sm font-semibold tracking-[0.25em] text-[color:var(--brand-strong)]">
          MUSHAF
        </a>
        <nav aria-label="Navigation principale" className="mt-10 space-y-1">
          {NAV.map((item) => (
            <NavItem key={item.label} item={item} active={item.href === active} />
          ))}
        </nav>
        <form action={signOut} className="mt-12">
          <button type="submit" className="text-sm text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]">
            Se déconnecter
          </button>
        </form>
      </aside>

      <div className="min-w-0 pb-24 md:pb-0">{children}</div>

      <nav
        aria-label="Navigation mobile"
        className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-[color:var(--border)] bg-[color:var(--bg)]/95 px-2 py-3 backdrop-blur md:hidden"
      >
        {NAV.filter((item) => item.href).map((item) => (
          <a
            key={item.label}
            href={item.href}
            aria-current={item.href === active ? "page" : undefined}
            className={`text-xs ${item.href === active ? "text-[color:var(--brand-strong)] font-medium" : "text-[color:var(--fg-muted)]"}`}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

function NavItem({ item, active }: { item: { label: string; href?: string }; active: boolean }) {
  if (!item.href) {
    return (
      <span className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-[color:var(--fg-muted)]/60" aria-disabled="true">
        {item.label}
        <span className="text-[10px] uppercase tracking-wider">bientôt</span>
      </span>
    );
  }
  return (
    <a
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`block rounded-xl px-3 py-2 text-sm transition-colors ${
        active
          ? "bg-[color:var(--surface)] font-medium text-[color:var(--brand-strong)]"
          : "text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]"
      }`}
    >
      {item.label}
    </a>
  );
}
