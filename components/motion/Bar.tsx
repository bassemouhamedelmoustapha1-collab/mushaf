"use client";

import { motion, useReducedMotion } from "motion/react";

/** Animated progress bar that fills once when it scrolls into view. */
export function Bar({ value, max, delay = 0 }: { value: number; max: number; delay?: number }) {
  const reduced = useReducedMotion();
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-[color:var(--mint)]">
      <motion.div
        className="h-full rounded-full bg-[color:var(--brand)]"
        initial={{ width: reduced ? `${pct}%` : "0%" }}
        whileInView={{ width: `${pct}%` }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}
