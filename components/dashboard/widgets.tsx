"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import type { CalendarCell } from "../../lib/tracking/stats";

/** Circular progress for the daily goal, animated on mount (instant when reduced motion is on). */
export function GoalRing({ progress, label }: { progress: number; label: string }) {
  const reduce = useReducedMotion();
  const size = 168;
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, progress));

  return (
    <div className="relative mx-auto h-[168px] w-[168px]" role="img" aria-label={`${Math.round(clamped * 100)} % de l'objectif du jour`}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--border)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--brand)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: reduce ? circumference * (1 - clamped) : circumference }}
          animate={{ strokeDashoffset: circumference * (1 - clamped) }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-semibold tracking-tight text-[color:var(--brand-strong)]">{Math.round(clamped * 100)}%</span>
        <span className="mt-1 text-xs text-[color:var(--fg-muted)]">{label}</span>
      </div>
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6 transition-transform duration-300 hover:-translate-y-0.5">
      <p className="text-sm text-[color:var(--fg-muted)]">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-[color:var(--brand-strong)]">{value}</p>
      {hint ? <p className="mt-2 text-xs text-[color:var(--fg-muted)]">{hint}</p> : null}
    </div>
  );
}

/** Month grid. `activeDays` marks days with recorded activity. Today is outlined. */
export function CalendarGrid({
  weeks,
  activeDays,
  today,
}: {
  weeks: CalendarCell[][];
  activeDays: ReadonlySet<string>;
  today: string;
}) {
  const headers = ["L", "M", "M", "J", "V", "S", "D"];
  return (
    <div role="grid" aria-label="Calendrier de l'étude" className="text-sm">
      <div role="row" className="grid grid-cols-7 gap-1 text-center text-xs text-[color:var(--fg-muted)]">
        {headers.map((h, i) => (
          <span key={i} role="columnheader">{h}</span>
        ))}
      </div>
      <div className="mt-2 space-y-1">
        {weeks.map((week, wi) => (
          <div role="row" key={wi} className="grid grid-cols-7 gap-1">
            {week.map((cell) => {
              const active = activeDays.has(cell.day);
              const isToday = cell.day === today;
              const dayNumber = Number(cell.day.slice(8));
              return (
                <div
                  role="gridcell"
                  key={cell.day}
                  aria-label={`${cell.day}${active ? ", étude" : ""}`}
                  className={`flex aspect-square items-center justify-center rounded-lg text-xs ${
                    cell.inMonth ? "" : "opacity-30"
                  } ${active ? "bg-[color:var(--brand)] text-[color:var(--bg)]" : "text-[color:var(--fg)]"} ${
                    isToday ? "ring-1 ring-[color:var(--accent)]" : ""
                  }`}
                >
                  {dayNumber}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Weekly minutes as bars that grow into place when shown. */
export function WeeklyBars({ data }: { data: { weekStart: string; minutes: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.minutes));
  return (
    <div className="flex h-40 items-end gap-3" role="img" aria-label="Minutes d'étude par semaine">
      {data.map((d) => (
        <div key={d.weekStart} className="flex flex-1 flex-col items-center gap-2">
          <motion.div
            className="w-full rounded-t-md bg-[color:var(--brand)]"
            initial={{ height: 0 }}
            animate={{ height: `${(d.minutes / max) * 100}%`, minHeight: d.minutes > 0 ? 4 : 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            style={{ opacity: d.minutes > 0 ? 1 : 0.15 }}
          />
          <span className="text-[10px] text-[color:var(--fg-muted)]">{d.weekStart.slice(5)}</span>
        </div>
      ))}
    </div>
  );
}
