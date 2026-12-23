import type { ReactNode } from "react";
import { Reveal } from "../motion/Reveal";

/** Shared layout for auth pages: centered card, quiet and focused. */
export function AuthShell({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-6 py-16">
      <Reveal className="w-full max-w-md">
        <a href="/" className="block text-center text-sm font-semibold tracking-[0.25em] text-[color:var(--brand-strong)]">
          MUSHAF
        </a>
        <div className="mt-10 rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8 md:p-10">
          <h1 className="text-2xl font-semibold tracking-tight text-[color:var(--brand-strong)]">{title}</h1>
          {lead ? <p className="mt-3 text-sm leading-relaxed text-[color:var(--fg-muted)]">{lead}</p> : null}
          <div className="mt-8">{children}</div>
        </div>
      </Reveal>
    </main>
  );
}

/** Explains a configuration or link error passed in the query string. */
export function AuthErrorNotice({ code }: { code?: string }) {
  if (!code) return null;
  const messages: Record<string, string> = {
    config: "Le service d'authentification n'est pas encore configuré.",
    lien: "Ce lien n'est plus valide. Demandez-en un nouveau.",
    google: "Connexion Google indisponible pour le moment.",
  };
  const text = messages[code];
  if (!text) return null;
  return (
    <p role="alert" className="mb-6 rounded-xl border border-[color:var(--border)] px-4 py-3 text-sm text-[color:var(--fg-muted)]">
      {text}
    </p>
  );
}
