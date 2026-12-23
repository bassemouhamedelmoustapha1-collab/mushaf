/**
 * Pure tracking helpers: streaks, totals, goal progress, calendar grid.
 * Dates are ISO calendar days ("YYYY-MM-DD"), handled in UTC so results do not
 * depend on the server's timezone.
 */

export type DailyActivity = {
  activity_date: string;
  minutes: number;
  verses_learned: number;
  verses_revised: number;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDay(value: string): boolean {
  if (!ISO_DAY.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number) as [number, number, number];
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

export function toIsoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(day: string, delta: number): string {
  const time = Date.parse(`${day}T00:00:00Z`) + delta * DAY_MS;
  return toIsoDay(new Date(time));
}

/** Monday = 0 … Sunday = 6 (French calendar convention). */
export function weekdayMondayFirst(day: string): number {
  const js = new Date(`${day}T00:00:00Z`).getUTCDay(); // 0 = Sunday
  return (js + 6) % 7;
}

/**
 * Consecutive active days ending today. If today is not yet active, the streak
 * is still counted from yesterday: an unfinished day never breaks a streak.
 */
export function currentStreak(activeDays: ReadonlySet<string>, today: string): number {
  let cursor = activeDays.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (activeDays.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function longestStreak(activeDays: ReadonlySet<string>): number {
  let best = 0;
  for (const day of activeDays) {
    if (activeDays.has(addDays(day, -1))) continue; // not the start of a run
    let length = 1;
    let cursor = addDays(day, 1);
    while (activeDays.has(cursor)) {
      length += 1;
      cursor = addDays(cursor, 1);
    }
    best = Math.max(best, length);
  }
  return best;
}

export function sumWithin(rows: readonly DailyActivity[], from: string, to: string) {
  let minutes = 0;
  let learned = 0;
  let revised = 0;
  let days = 0;
  for (const row of rows) {
    if (row.activity_date < from || row.activity_date > to) continue;
    minutes += row.minutes;
    learned += row.verses_learned;
    revised += row.verses_revised;
    if (row.minutes > 0 || row.verses_learned > 0 || row.verses_revised > 0) days += 1;
  }
  return { minutes, learned, revised, activeDays: days };
}

/** Share of the daily verse goal reached, between 0 and 1. */
export function goalProgress(versesToday: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(1, Math.max(0, versesToday / goal));
}

/** Minutes per week for the last `weeks` weeks ending with the week of `today`. Oldest first. */
export function weeklyMinutes(rows: readonly DailyActivity[], today: string, weeks = 8) {
  const monday = addDays(today, -weekdayMondayFirst(today));
  const result: { weekStart: string; minutes: number }[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const start = addDays(monday, -7 * i);
    const end = addDays(start, 6);
    result.push({ weekStart: start, minutes: sumWithin(rows, start, end).minutes });
  }
  return result;
}

export interface CalendarCell {
  day: string;
  inMonth: boolean;
}

/** Full weeks (Monday first) covering the given month. */
export function monthGrid(year: number, month: number): CalendarCell[][] {
  const first = `${year}-${String(month).padStart(2, "0")}-01`;
  const lastDayNumber = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const last = `${year}-${String(month).padStart(2, "0")}-${String(lastDayNumber).padStart(2, "0")}`;

  const start = addDays(first, -weekdayMondayFirst(first));
  const end = addDays(last, 6 - weekdayMondayFirst(last));

  const weeks: CalendarCell[][] = [];
  let cursor = start;
  while (cursor <= end) {
    const week: CalendarCell[] = [];
    for (let i = 0; i < 7; i++) {
      week.push({ day: cursor, inMonth: cursor >= first && cursor <= last });
      cursor = addDays(cursor, 1);
    }
    weeks.push(week);
  }
  return weeks;
}

/** Gentle, rule-based suggestions. Never blames the user for a missed day. */
export function recommendations(input: {
  versesToday: number;
  goal: number;
  dueRevisions: number;
  streak: number;
  activeToday: boolean;
}): string[] {
  const tips: string[] = [];
  if (input.dueRevisions > 0) {
    tips.push(`${input.dueRevisions} verset(s) à réviser aujourd'hui. Les révisions passent avant les nouveaux versets.`);
  }
  if (!input.activeToday) {
    tips.push("Une courte séance suffit à garder le rythme. Commencez par une révision légère.");
  } else if (input.goal > 0 && input.versesToday < input.goal) {
    tips.push(`Il reste ${input.goal - input.versesToday} verset(s) pour atteindre votre objectif du jour.`);
  } else if (input.goal > 0) {
    tips.push("Objectif du jour atteint. Une révision supplémentaire ancre mieux ce que vous avez appris.");
  }
  if (input.streak >= 7) {
    tips.push(`${input.streak} jours de suite. Continuez à votre rythme, sans forcer.`);
  }
  return tips;
}
