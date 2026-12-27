"use client";

import { useState, useTransition } from "react";
import { toggleBookmark } from "../../app/mushaf/actions";

/**
 * The verse number, used as a bookmark switch: a click adds or removes the
 * bookmark. A visitor who is not signed in is told so, nothing is saved.
 */
export function VerseMarker({
  surah,
  verse,
  marked,
  signedIn,
}: {
  surah: number;
  verse: number;
  marked: boolean;
  signedIn: boolean;
}) {
  const [isMarked, setIsMarked] = useState(marked);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onClick() {
    if (!signedIn) {
      setMessage("Connectez-vous pour ajouter un marque-page.");
      return;
    }
    startTransition(async () => {
      const result = await toggleBookmark(surah, verse);
      if (result.ok) {
        setIsMarked(result.marked);
        setMessage(null);
      } else {
        setMessage(result.message);
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        aria-pressed={isMarked}
        aria-label={`Verset ${verse}${isMarked ? ", marque-page ajouté" : ", ajouter un marque-page"}`}
        title={isMarked ? "Retirer le marque-page" : "Ajouter un marque-page"}
        className={`text-sm rounded-full px-1.5 transition-colors ${
          isMarked
            ? "bg-[color:var(--accent)] text-[color:var(--bg)]"
            : "text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]"
        }`}
      >
        ﴿{verse}﴾
      </button>
      {message ? (
        <span role="alert" className="mx-1 text-xs text-[color:var(--fg-muted)]">
          {message}
        </span>
      ) : null}
    </>
  );
}
