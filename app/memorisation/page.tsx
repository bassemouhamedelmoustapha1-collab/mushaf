import Link from "next/link";
import { AppShell } from "../../components/app/AppShell";
import { Reveal } from "../../components/motion/Reveal";
import { HifzSession } from "../../components/hifz/HifzSession";

export default function MemorisationPage() {
  return (
    <AppShell active="/memorisation">
      <main className="mx-auto max-w-4xl px-6 py-12">
        <Reveal>
          <h1 className="text-3xl font-semibold tracking-tight text-[color:var(--brand-strong)] md:text-4xl">Mémorisation</h1>
          <p className="mt-3 max-w-xl text-[color:var(--fg-muted)]">
            Une séance se déroule en huit étapes, du choix du passage à sa validation.
          </p>
          <Link
            href="/memorisation/test"
            className="mt-6 inline-flex rounded-full border border-[color:var(--border)] px-5 py-2 text-sm font-medium text-[color:var(--brand-strong)]"
          >
            Faire un test de lecture
          </Link>
        </Reveal>
        <div className="mt-12">
          <HifzSession />
        </div>
      </main>
    </AppShell>
  );
}
