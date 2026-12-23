"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";

/**
 * Welcome sequence shown before the site, once per browser session.
 * Bars rise into an arch (the carousel curve), the wordmark rises letter by
 * letter, then the veil slides up. Skippable. Skipped entirely when the user
 * prefers reduced motion.
 */

const SESSION_KEY = "mushaf-intro-seen";
const HOLD_MS = 2600;
const EASE = [0.22, 1, 0.36, 1] as const;
const LETTERS = "MUSHAF".split("");
// Arch heights: low at the edges, tallest in the centre, like the carousel curve.
const BARS = [0.45, 0.6, 0.78, 1, 0.78, 0.6, 0.45];

function shouldSkip(): boolean {
  try {
    if (sessionStorage.getItem(SESSION_KEY) === "1") return true;
  } catch {
    // Storage blocked: show the intro, it is only cosmetic.
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function WelcomeIntro() {
  // Starts covering the page so no content flashes before the check runs.
  const [open, setOpen] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (shouldSkip()) {
      setOpen(false);
      return;
    }
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore: the intro may show again on reload.
    }
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => setLeaving(true), HOLD_MS);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = "";
    };
  }, []);

  if (!open) return null;

  return (
    <motion.div
      role="dialog"
      aria-label="Bienvenue sur MUSHAF"
      className="fixed inset-0 z-[300] flex flex-col items-center justify-center overflow-hidden bg-[color:var(--bg)]"
      initial={{ y: 0 }}
      animate={leaving ? { y: "-100%" } : { y: 0 }}
      transition={{ duration: 0.9, ease: EASE }}
      onAnimationComplete={() => {
        if (leaving) {
          document.body.style.overflow = "";
          setOpen(false);
        }
      }}
    >
      {/* Soft glow behind the arch. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[38rem] w-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,var(--mint)_0%,transparent_65%)] opacity-70 blur-2xl"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.7 }}
        transition={{ duration: 1.6, ease: EASE }}
      />

      <div className="relative flex flex-col items-center gap-10">
        <div className="flex h-40 items-end gap-3" aria-hidden>
          {BARS.map((h, i) => (
            <motion.span
              key={i}
              className="block w-3 origin-bottom rounded-full"
              style={{
                height: `${h * 9}rem`,
                background: i === 3 ? "var(--brand)" : i % 2 === 0 ? "var(--mint)" : "var(--brand-strong)",
              }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.9, delay: 0.1 + i * 0.07, ease: EASE }}
            />
          ))}
        </div>

        <p
          className="flex gap-1 text-5xl font-semibold tracking-[0.25em] text-[color:var(--brand-strong)] md:text-7xl"
          style={{ fontFamily: "var(--font-inter-tight), var(--font-sans), sans-serif" }}
        >
          <span className="sr-only">MUSHAF</span>
          {LETTERS.map((ch, i) => (
            <motion.span
              key={i}
              aria-hidden
              initial={{ y: "60%", opacity: 0, filter: "blur(10px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              transition={{ duration: 0.8, delay: 0.7 + i * 0.06, ease: EASE }}
            >
              {ch}
            </motion.span>
          ))}
        </p>

        <motion.p
          className="text-sm tracking-[0.2em] text-[color:var(--fg-muted)]"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 0.8, ease: EASE }}
        >
          Lecture · Apprentissage · Mémorisation
        </motion.p>
      </div>

      <div className="absolute bottom-12 left-1/2 h-px w-56 -translate-x-1/2 overflow-hidden rounded-full bg-[color:var(--border)]">
        <motion.div
          className="h-full origin-left bg-[color:var(--brand)]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: HOLD_MS / 1000, ease: "linear" }}
        />
      </div>

      <button
        type="button"
        onClick={() => setLeaving(true)}
        className="absolute right-6 top-6 text-sm text-[color:var(--fg-muted)] transition-colors hover:text-[color:var(--fg)]"
      >
        Passer
      </button>
    </motion.div>
  );
}
