import { DAY_KEYS, type DayKey } from '../types/poem'

/** Format a Date as YYYY-MM-DD */
export function formatDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Today as YYYY-MM-DD */
export function todayStr(): string {
  return formatDate(new Date())
}

// ── Poem schedule ─────────────────────────────────────────────────────────
// Keep in sync with supabase/functions/generate-poem/index.ts. A poem is
// stored under the date it starts and stays up until the next start date:
//   - before DAILY_FROM: weekly, starting each Thursday
//   - DAILY_FROM through DAILY_UNTIL: a new poem every day
//   - after DAILY_UNTIL: twice a week, on TWICE_WEEKLY_DAYS
const DAILY_FROM = '2026-12-06'
const DAILY_UNTIL = '2026-12-09'
const TWICE_WEEKLY_DAYS = [1, 4] // Monday, Thursday (0 = Sunday)

/** Shift a YYYY-MM-DD date by N days */
export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return formatDate(d)
}

/** Whole days from one YYYY-MM-DD date to another */
export function daysBetween(fromStr: string, toStr: string): number {
  const from = new Date(fromStr + 'T00:00:00').getTime()
  const to = new Date(toStr + 'T00:00:00').getTime()
  return Math.round((to - from) / (1000 * 60 * 60 * 24))
}

function weekday(dateStr: string): number {
  return new Date(dateStr + 'T00:00:00').getDay()
}

/** The start date of the poem that is showing on the given date. */
export function poemStartDate(dateStr: string): string {
  if (dateStr < DAILY_FROM) {
    return addDays(dateStr, -((weekday(dateStr) - 4 + 7) % 7))
  }
  if (dateStr <= DAILY_UNTIL) return dateStr
  for (let back = 0; back < 7; back++) {
    const d = addDays(dateStr, -back)
    if (d <= DAILY_UNTIL) return addDays(DAILY_UNTIL, 1)
    if (TWICE_WEEKLY_DAYS.includes(weekday(d))) return d
  }
  return dateStr
}

/** Which of a poem's daily images to show today: day 0 on the day it
 *  starts, up to day 6. */
export function getDayKey(startDate: string, today: string): DayKey {
  const index = Math.min(Math.max(daysBetween(startDate, today), 0), DAY_KEYS.length - 1)
  return DAY_KEYS[index]
}
