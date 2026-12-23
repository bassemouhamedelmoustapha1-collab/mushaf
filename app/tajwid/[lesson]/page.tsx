import { notFound } from "next/navigation";
import { AppShell } from "../../../components/app/AppShell";
import { LessonPlayer } from "../../../components/tajwid/LessonPlayer";
import { LESSONS, findLesson } from "../../../lib/tajwid/lessons";
import { isUnlocked, type LessonProgress } from "../../../lib/tajwid/progress";

const progress: LessonProgress[] = [];

export default async function LessonPage({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson: id } = await params;
  const lesson = findLesson(id);
  if (!lesson) notFound();
  // Locked lessons are not shown, so they cannot be reached by typing the address.
  if (!isUnlocked(lesson, progress)) notFound();

  const next = LESSONS.find((l) => l.position === lesson.position + 1);

  return (
    <AppShell active="/tajwid">
      <main className="mx-auto max-w-3xl px-6 py-12">
        <a href="/tajwid" className="text-sm text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]">← Tajwid</a>
        <p className="mt-6 text-xs uppercase tracking-[0.25em] text-[color:var(--accent)]">Leçon {lesson.position}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[color:var(--brand-strong)]">{lesson.title}</h1>
        <p className="mt-3 text-[color:var(--fg-muted)]">{lesson.summary}</p>
        <div className="mt-12">
          <LessonPlayer lesson={lesson} nextHref={next ? `/tajwid/${next.id}` : null} />
        </div>
      </main>
    </AppShell>
  );
}
