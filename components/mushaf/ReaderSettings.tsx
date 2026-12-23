"use client";

import { useEffect, useState } from "react";
import { ThemeSwitcher } from "../ThemeSwitcher";

const SIZE_KEY = "mushaf-font-size";
const TRANSLATION_KEY = "mushaf-translation";
const MIN_SIZE = 16;
const MAX_SIZE = 44;
const DEFAULT_SIZE = 26;
const TRANSLATIONS = [
  { id: "none", label: "Sans traduction" },
  { id: "fr", label: "Français" },
  { id: "en", label: "English" },
] as const;

/**
 * Reader preferences: Arabic font size, translation language, full-screen.
 * Stored in localStorage; the size is exposed as the --quran-size CSS variable.
 */
export function ReaderSettings() {
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [translation, setTranslation] = useState<(typeof TRANSLATIONS)[number]["id"]>("none");
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const savedSize = Number(window.localStorage.getItem(SIZE_KEY));
    if (Number.isInteger(savedSize) && savedSize >= MIN_SIZE && savedSize <= MAX_SIZE) setSize(savedSize);
    const savedTranslation = window.localStorage.getItem(TRANSLATION_KEY);
    if (savedTranslation === "none" || savedTranslation === "fr" || savedTranslation === "en") setTranslation(savedTranslation);
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty("--quran-size", `${size}px`);
    window.localStorage.setItem(SIZE_KEY, String(size));
  }, [size]);

  useEffect(() => {
    window.localStorage.setItem(TRANSLATION_KEY, translation);
    document.documentElement.dataset.translation = translation;
  }, [translation]);

  async function toggleFullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await document.documentElement.requestFullscreen();
    }
  }

  const button = "rounded-full border border-[color:var(--border)] px-3 py-1.5 text-sm text-[color:var(--fg-muted)] transition-colors hover:text-[color:var(--fg)]";

  return (
    <div className="flex flex-wrap items-center gap-3" role="toolbar" aria-label="Réglages de lecture">
      <div className="flex items-center gap-1" role="group" aria-label="Taille du texte">
        <button type="button" className={button} onClick={() => setSize((s) => Math.max(MIN_SIZE, s - 2))} aria-label="Réduire la taille du texte">
          A−
        </button>
        <span className="w-10 text-center text-xs tabular-nums text-[color:var(--fg-muted)]" aria-live="polite">{size}</span>
        <button type="button" className={button} onClick={() => setSize((s) => Math.min(MAX_SIZE, s + 2))} aria-label="Augmenter la taille du texte">
          A+
        </button>
      </div>

      <label className="text-sm text-[color:var(--fg-muted)]">
        <span className="sr-only">Traduction</span>
        <select
          value={translation}
          onChange={(e) => setTranslation(e.target.value as (typeof TRANSLATIONS)[number]["id"])}
          className="rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-1.5 text-sm text-[color:var(--fg)]"
        >
          {TRANSLATIONS.map((t) => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
      </label>

      <button type="button" className={button} onClick={toggleFullscreen} aria-pressed={fullscreen}>
        {fullscreen ? "Quitter le plein écran" : "Plein écran"}
      </button>

      <ThemeSwitcher />
    </div>
  );
}
