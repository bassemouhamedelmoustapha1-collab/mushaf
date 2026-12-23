"use client";

import { useEffect, useState } from "react";

const THEMES = [
  { id: "light", label: "Clair" },
  { id: "dark", label: "Sombre" },
  { id: "night", label: "Lecture nocturne" },
] as const;

type ThemeId = (typeof THEMES)[number]["id"];

/** Cycles light → dark → night. Stored in localStorage; applied via data-theme. */
export function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>("light");

  useEffect(() => {
    const saved = window.localStorage.getItem("mushaf-theme");
    if (saved === "light" || saved === "dark" || saved === "night") {
      setTheme(saved);
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("mushaf-theme", theme);
  }, [theme]);

  const next = THEMES[(THEMES.findIndex((t) => t.id === theme) + 1) % THEMES.length];
  const current = THEMES.find((t) => t.id === theme)!;

  return (
    <button
      type="button"
      onClick={() => setTheme(next!.id)}
      aria-label={`Thème : ${current.label}. Passer à : ${next!.label}`}
      title={`Thème : ${current.label}`}
      className="rounded-full border border-[color:var(--border)] px-3 py-1.5 text-sm text-[color:var(--fg-muted)] transition-colors hover:text-[color:var(--fg)]"
    >
      {current.label}
    </button>
  );
}
