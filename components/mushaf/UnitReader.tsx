import type { UnitVerse } from "../../lib/quran/reference";
import { bookmarkKey } from "../../lib/quran/bookmarks";
import { VerseMarker } from "./VerseMarker";

const LABELS = { page: "Page", juz: "Juz", hizb: "Hizb" } as const;

/**
 * Verses of one page, juz or hizb. Verses are shown in Mushaf order; a line
 * marks where a new surah begins. Text comes only from the imported table.
 */
export function UnitReader({
  kind,
  n,
  verses,
  total,
  bookmarked,
  signedIn,
}: {
  kind: keyof typeof LABELS;
  n: number;
  verses: UnitVerse[];
  total: number;
  bookmarked: string[];
  signedIn: boolean;
}) {
  const marks = new Set(bookmarked);
  const prev = n > 1 ? n - 1 : null;
  const next = n < total ? n + 1 : null;
  const base = `/mushaf/${kind}`;

  return (
    <>
      <nav className="flex items-center justify-between text-sm" aria-label={`Navigation ${LABELS[kind].toLowerCase()}`}>
        {prev ? <a href={`${base}/${prev}`} className="text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]">← {LABELS[kind]} {prev}</a> : <span />}
        {next ? <a href={`${base}/${next}`} className="text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]">{LABELS[kind]} {next} →</a> : <span />}
      </nav>

      <article lang="ar" dir="rtl" className="mt-8 text-right leading-[2.6]" style={{ fontFamily: "var(--font-quran)", fontSize: "1.7rem" }}>
        {verses.map((v, i) => {
          const newSurah = i === 0 || verses[i - 1]?.surah !== v.surah;
          return (
            <span key={`${v.surah}-${v.number}`}>
              {newSurah ? (
                <span dir="ltr" className="block my-4 text-center font-sans text-sm text-[color:var(--accent)]">
                  Sourate {v.surahName} ({v.surah})
                </span>
              ) : null}
              {v.text}{" "}
              <VerseMarker
                surah={v.surah}
                verse={v.number}
                marked={marks.has(bookmarkKey(v.surah, v.number))}
                signedIn={signedIn}
              />{" "}
            </span>
          );
        })}
      </article>
      <p className="mt-10 text-center text-xs text-[color:var(--fg-muted)]">
        Texte Uthmani, source : Tanzil (licence CC BY 3.0)
      </p>
    </>
  );
}
