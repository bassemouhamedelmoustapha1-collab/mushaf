import { AppShell } from "../../components/app/AppShell";
import { Reveal } from "../../components/motion/Reveal";
import { LESSONS } from "../../lib/tajwid/lessons";
import { isUnlocked, type LessonProgress } from "../../lib/tajwid/progress";

// No saved progress yet: only the first lesson is open. Reads from tajwid_progress later.
const progress: LessonProgress[] = [];

export default function TajwidPage() {
  return (
    <AppShell active="/tajwid">
      <main className="mx-auto max-w-4xl px-6 py-12">
        <Reveal>
          <h1 className="text-3xl font-semibold tracking-tight text-[color:var(--brand-strong)] md:text-4xl">Tajwid</h1>
          <p className="mt-3 max-w-xl text-[color:var(--fg-muted)]">
            Les règles de lecture, une leçon après l'autre. Chaque leçon s'ouvre quand la précédente est validée.
          </p>
        </Reveal>

        <ol className="mt-12 space-y-4">
          {LESSONS.map((lesson, i) => {
            const open = isUnlocked(lesson, progress);
            const inner = (
              <div className="flex items-start gap-5">
                <span className="text-sm tabular-nums text-[color:var(--accent)]">{String(lesson.position).padStart(2, "0")}</span>
                <div className="flex-1">
                  <p className="font-medium">{lesson.title}</p>
                  <p className="mt-1 text-sm text-[color:var(--fg-muted)]">{lesson.summary}</p>
                </div>
                <span className="text-xs text-[color:var(--fg-muted)]">{open ? "Ouvrir" : "Verrouillée"}</span>
              </div>
            );
            return (
              <Reveal as="li" key={lesson.id} delay={i * 0.04}>
                {open ? (
                  <a href={`/tajwid/${lesson.id}`} className="block rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6 transition-colors hover:border-[color:var(--accent)]">
                    {inner}
                  </a>
                ) : (
                  <div aria-disabled="true" className="rounded-2xl border border-dashed border-[color:var(--border)] p-6 opacity-60">
                    {inner}
                  </div>
                )}
              </Reveal>
            );
          })}
        </ol>
      </main>
    </AppShell>
  );
}
